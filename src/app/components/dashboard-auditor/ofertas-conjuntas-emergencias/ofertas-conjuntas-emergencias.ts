import { afterRenderEffect, Component, computed, effect, ElementRef, input, signal, viewChild } from '@angular/core';
import { OfertasEmergenciaDto, OfertasConjuntasEmergenciasDto, OfertasParcialesEmergenciasDto } from '../../../models/indicadores.model';
import { ESTADOS_LOTES_CONJUNTOS } from '../../../shared/ofertas-conjuntas-indicador';

const COLORES_ESTADO: Record<string, string> = {
  PENDIENTE: '#1d4ed8', VALIDADA: '#0f766e', NO_HABILITADA: '#b91c1c',
  SELECCIONADA: '#6d28d9', ADJUDICADA: '#4338ca', NO_SELECCIONADA: '#9a3412',
  FINALIZADA: '#15803d', RETIRADA: '#475569', SIN_ESTADO: '#334155',
};
const FILAS_VISIBLES_DETALLE = 10;

@Component({
  selector: 'app-ofertas-conjuntas-emergencias',
  standalone: true,
  templateUrl: './ofertas-conjuntas-emergencias.html',
  styleUrl: './ofertas-conjuntas-emergencias.scss',
})
export class OfertasConjuntasEmergenciasComponent {
  readonly datos = input.required<OfertasConjuntasEmergenciasDto | OfertasParcialesEmergenciasDto>();
  readonly modalidad = input<'conjuntas' | 'parciales'>('conjuntas');
  readonly esParcial = computed(() => this.modalidad() === 'parciales');
  readonly emergenciaSeleccionada = signal('');
  private readonly tablaDetalle = viewChild<ElementRef<HTMLTableElement>>('tablaDetalle');
  readonly estadosLotes = ESTADOS_LOTES_CONJUNTOS.map((estado) => ({
    ...estado,
    color: COLORES_ESTADO[estado.id] ?? COLORES_ESTADO['SIN_ESTADO'],
  }));
  readonly estadosDetalle = this.estadosLotes.filter((estado) =>
    ['VALIDADA', 'NO_HABILITADA', 'ADJUDICADA', 'FINALIZADA'].includes(estado.id),
  );
  readonly emergenciasActivas = computed(() => this.datos().bonitaDisponible
    ? this.datos().emergencias.filter((e) => e.estadoBonita === 'ACTIVO').map((fila) => ({
      ...fila,
      ofertas: 'ofertasParciales' in fila ? fila.ofertasParciales : fila.ofertasConjuntas,
    }))
    : [],
  );
  readonly filas = computed(() => this.emergenciasActivas().filter((e) =>
    !this.emergenciaSeleccionada() || String(e.emergenciaId) === this.emergenciaSeleccionada(),
  ));
  readonly filasOrdenadas = computed(() => [...this.filas()].sort((a, b) =>
    b.ofertas - a.ofertas || b.lotesOfertados - a.lotesOfertados || a.emergenciaId - b.emergenciaId,
  ));
  readonly resumen = computed(() => this.filas().reduce((total, fila) => ({
    ofertas: total.ofertas + fila.ofertas,
    lotes: total.lotes + fila.lotesOfertados,
  }), { ofertas: 0, lotes: 0 }));
  readonly maxOfertas = computed(() => Math.max(1, ...this.filas().map((f) => f.ofertas)));
  readonly maxLotes = computed(() => Math.max(1, ...this.filas().map((f) => f.lotesOfertados)));
  readonly leyendaLotes = computed(() => this.estadosLotes.map((estado) => ({
    ...estado,
    cantidad: this.filas().reduce((total, fila) => total + (fila.lotesPorEstado[estado.id] ?? 0), 0),
  })).filter((estado) => estado.cantidad > 0));

  marcasEje(maximo: number): number[] {
    return [...new Set(Array.from({ length: 5 }, (_, i) => Math.round(maximo * i / 4)))];
  }

  ancho(cantidad: number, maximo: number): number {
    return maximo > 0 ? cantidad / maximo * 100 : 0;
  }

  descripcionLotes(fila: OfertasEmergenciaDto): string {
    return this.estadosLotes.filter((e) => (fila.lotesPorEstado[e.id] ?? 0) > 0)
      .map((e) => `${e.etiqueta}: ${fila.lotesPorEstado[e.id]}`).join(' · ')
      || (this.esParcial() ? 'Sin ofertas parciales' : 'Sin lotes ofertados');
  }

  seleccionarEmergencia(id: number): void {
    this.emergenciaSeleccionada.update((actual) => actual === String(id) ? '' : String(id));
  }

  constructor() {
    effect(() => {
      this.datos();
      this.limpiarFiltros();
    });
    afterRenderEffect((onCleanup) => {
      this.filas();
      const tabla = this.tablaDetalle()?.nativeElement;
      if (!tabla) return;

      this.actualizarAlturaDetalle();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.actualizarAlturaDetalle());
      observer.observe(tabla);
      Array.from(tabla.tBodies[0]?.rows ?? []).slice(0, FILAS_VISIBLES_DETALLE)
        .forEach((fila) => observer.observe(fila));
      onCleanup(() => observer.disconnect());
    });
  }

  actualizarAlturaDetalle(): void {
    const tabla = this.tablaDetalle()?.nativeElement;
    const contenedor = tabla?.parentElement;
    if (!tabla || !contenedor) return;

    const filas = tabla.tBodies[0]?.rows;
    if (!filas || filas.length <= FILAS_VISIBLES_DETALLE) {
      contenedor.style.removeProperty('--detalle-altura');
      return;
    }
    if (!tabla.getBoundingClientRect().height) return;

    // Incluye el título, los encabezados y diez filas completas, aun si el texto ocupa varias líneas.
    const alto = filas[FILAS_VISIBLES_DETALLE - 1].getBoundingClientRect().bottom
      - contenedor.getBoundingClientRect().top + contenedor.scrollTop
      + contenedor.offsetHeight - contenedor.clientHeight;
    contenedor.style.setProperty('--detalle-altura', `${Math.ceil(alto)}px`);
  }

  limpiarFiltros(): void {
    this.emergenciaSeleccionada.set('');
  }
}
