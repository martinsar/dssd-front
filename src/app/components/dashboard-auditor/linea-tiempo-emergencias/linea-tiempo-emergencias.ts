import { DatePipe } from '@angular/common';
import { Component, computed, effect, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HitoLineaTiempoDto, LineaTiempoEmergenciaDto, LineasTiempoEmergenciasDto } from '../../../models/indicadores.model';
import { etiquetaEstadoOferta } from '../../../shared/etiquetas';

@Component({
  selector: 'app-linea-tiempo-emergencias',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './linea-tiempo-emergencias.html',
  styleUrl: './linea-tiempo-emergencias.scss',
})
export class LineaTiempoEmergenciasComponent {
  readonly datos = input.required<LineasTiempoEmergenciasDto>();
  readonly filas = computed(() => this.datos().bonitaDisponible
    ? this.datos().emergencias.filter((e) => e.estadoBonita === 'ACTIVO') : []);
  readonly emergenciaIdSeleccionada = signal<number | null>(null);
  readonly emergenciaSeleccionada = computed(() =>
    this.filas().find((f) => f.emergenciaId === this.emergenciaIdSeleccionada()) ?? this.filas()[0] ?? null);
  readonly totalOfertas = computed(() => this.filas().reduce((n, f) => n + (f.ofertasRecibidas?.length ?? 0), 0));
  readonly conAdjudicacion = computed(() => this.filas().filter((f) => f.primeraAdjudicacion.fecha !== null).length);
  readonly ofertasSeleccionadas = computed(() => this.emergenciaSeleccionada()?.ofertasRecibidas ?? []);
  readonly ofertasGraficables = computed(() => this.ofertasSeleccionadas().filter((o) => o.recepcion.transcurrido !== null));
  readonly alturaGrafico = computed(() => 145 + this.ofertasGraficables().length * 44);
  readonly yAdjudicacion = computed(() => 85 + this.ofertasGraficables().length * 44);
  readonly etiquetaEstadoOferta = (estado: string) => estado === 'SIN_ESTADO' ? 'Sin estado' : etiquetaEstadoOferta(estado);
  readonly maxHoras = computed(() => {
    const fila = this.emergenciaSeleccionada();
    return fila ? Math.max(0, ...[fila.primeraOferta, fila.primeraAdjudicacion,
      ...this.ofertasSeleccionadas().map((o) => o.recepcion)]
      .map((h) => this.horas(fila, h) ?? 0)) : 0;
  });
  readonly marcas = computed(() => this.maxHoras() === 0 ? [0]
    : Array.from({ length: 5 }, (_, i) => this.maxHoras() * i / 4));

  constructor() {
    effect(() => {
      const filas = this.filas();
      if (!filas.some((f) => f.emergenciaId === this.emergenciaIdSeleccionada())) {
        this.emergenciaIdSeleccionada.set(filas[0]?.emergenciaId ?? null);
      }
    });
  }

  horas(fila: LineaTiempoEmergenciaDto, hito: HitoLineaTiempoDto): number | null {
    return hito.transcurrido === null ? null : hito.transcurrido * (fila.unidadTiempo === 'HORAS' ? 1 : 24);
  }

  posicion(horas: number): number {
    return 60 + (this.maxHoras() > 0 ? horas / this.maxHoras() * 880 : 0);
  }

  x(fila: LineaTiempoEmergenciaDto, hito: HitoLineaTiempoDto): number {
    return this.posicion(this.horas(fila, hito) ?? 0);
  }

  formatearHoras(horas: number): string {
    if (horas === 0) return '0 h';
    if (horas < 1 / 60) return `${Math.round(horas * 3600)} s`;
    if (horas < 1) return `${Math.round(horas * 60)} min`;
    if (horas >= 24) return `${Number((horas / 24).toFixed(2))} d`;
    return `${Number(horas.toFixed(2))} h`;
  }

  tiempo(fila: LineaTiempoEmergenciaDto, hito: HitoLineaTiempoDto): string {
    if (hito.transcurrido !== null) {
      if (fila.unidadTiempo === 'HORAS' && hito.fuente === 'DSSD_DB_DEMO') {
        return `${Math.round(hito.transcurrido * 60)} min`;
      }
      return fila.unidadTiempo === 'HORAS' ? this.formatearHoras(hito.transcurrido)
        : `${hito.transcurrido} días calendario`;
    }
    return ({ PENDIENTE: 'Pendiente', SIN_FECHA: 'Fecha no disponible', SIN_INICIO: 'Sin fecha de inicio',
      FECHA_INCONSISTENTE: 'Fecha fuera de orden' } as Record<string, string>)[hito.estado] ?? 'Sin duración disponible';
  }

  tiempoEje(horas: number): string {
    return this.emergenciaSeleccionada()?.inicio.fuente === 'DSSD_DB_DEMO'
      ? `${Math.round(horas * 60)} min` : this.formatearHoras(horas);
  }

  fuenteHito(hito: HitoLineaTiempoDto): string {
    if (hito.fuente === 'DSSD_DB_DEMO') return 'Cronología simulada de demo';
    return hito.fuente === 'BONITA_API' ? 'Inicio del caso en Bonita' : 'Registro local';
  }

  hitos(fila: LineaTiempoEmergenciaDto) {
    return [
      { clave: 'inicio', nombre: 'Inicio de la emergencia', dato: fila.inicio },
      { clave: 'oferta', nombre: 'Primera oferta recibida', dato: fila.primeraOferta },
      { clave: 'adjudicacion', nombre: 'Primera adjudicación formal', dato: fila.primeraAdjudicacion },
    ];
  }

  descripcion(fila: LineaTiempoEmergenciaDto): string {
    return `Emergencia #${fila.emergenciaId}. ${fila.ofertasRecibidas?.length ?? 0} ofertas recibidas. Desde el inicio hasta la primera oferta: ${this.tiempo(fila, fila.primeraOferta)}. Hasta la primera adjudicación: ${this.tiempo(fila, fila.primeraAdjudicacion)}.`;
  }
}
