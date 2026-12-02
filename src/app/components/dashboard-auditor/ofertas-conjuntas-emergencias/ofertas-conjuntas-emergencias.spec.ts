import { TestBed } from '@angular/core/testing';
import { OfertasConjuntasEmergenciasDto, OfertasParcialesEmergenciasDto } from '../../../models/indicadores.model';
import { OfertasConjuntasEmergenciasComponent } from './ofertas-conjuntas-emergencias';

const DATOS: OfertasConjuntasEmergenciasDto = {
  fuente: 'DSSD_DB + BONITA_API', bonitaDisponible: true, mensaje: null,
  emergencias: [
    { emergenciaId: 18, tipoDesastre: 'Temporal', zonaAfectada: 'La Plata', caseId: 118,
      estadoBonita: 'ACTIVO', ofertasConjuntas: 2, ofertasConjuntasSinLotes: 0,
      lotesOfertados: 5, lotesPorEstado: { FINALIZADA: 5 } },
    { emergenciaId: 12, tipoDesastre: 'Inundación', zonaAfectada: 'Berisso', caseId: 112,
      estadoBonita: 'ACTIVO', ofertasConjuntas: 3, ofertasConjuntasSinLotes: 1,
      lotesOfertados: 2, lotesPorEstado: { PENDIENTE: 1, ADJUDICADA: 1 } },
  ],
};

describe('OfertasConjuntasEmergenciasComponent', () => {
  async function crear(datos: OfertasConjuntasEmergenciasDto | OfertasParcialesEmergenciasDto = DATOS, modalidad = 'conjuntas') {
    await TestBed.configureTestingModule({ imports: [OfertasConjuntasEmergenciasComponent] }).compileComponents();
    const fixture = TestBed.createComponent(OfertasConjuntasEmergenciasComponent);
    fixture.componentRef.setInput('modalidad', modalidad);
    fixture.componentRef.setInput('datos', datos);
    fixture.detectChanges();
    return fixture;
  }

  it('distingue las dos conjuntas de los cinco lotes finalizados del caso #18', async () => {
    const fixture = await crear();
    const row = (fixture.nativeElement as HTMLElement).querySelector('tbody tr')!;
    const celdas = Array.from(row.querySelectorAll('td')).map((td) => td.textContent?.trim());
    expect(row.textContent).toContain('#18');
    expect(celdas.slice(0, 3)).toEqual(['118', '2', '5']);
    const columnaFinalizada = fixture.componentInstance.estadosDetalle.findIndex((e) => e.id === 'FINALIZADA');
    expect(celdas[3 + columnaFinalizada]).toBe('5');
    expect(fixture.nativeElement.textContent).toContain('Lotes ofertados: Finalizada');
  });

  it('permite seleccionar una barra y limpiar la selección desde la cabecera', async () => {
    const fixture = await crear();
    const root = fixture.nativeElement as HTMLElement;
    const limpiar = root.querySelector<HTMLButtonElement>('header .acciones button')!;
    expect(limpiar.disabled).toBe(true);
    root.querySelector<HTMLButtonElement>('.barra-emergencia[data-emergencia="18"]')!.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(root.querySelector('tbody')?.textContent).toContain('#18');
    expect(limpiar.disabled).toBe(false);
    limpiar.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(limpiar.disabled).toBe(true);
  });

  it('avisa si no puede confirmar los casos activos y reinicia la selección al cambiar el período', async () => {
    const fixture = await crear();
    fixture.componentInstance.emergenciaSeleccionada.set('18');
    fixture.detectChanges();
    fixture.componentRef.setInput('datos', {
      ...DATOS, bonitaDisponible: false, mensaje: 'Sin conexión',
      emergencias: [{ ...DATOS.emergencias[1], estadoBonita: 'BONITA_NO_DISPONIBLE' }],
    });
    fixture.detectChanges();
    expect(fixture.componentInstance.emergenciaSeleccionada()).toBe('');
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[role="status"]')?.textContent).toContain('No se pueden confirmar los casos activos');
    expect(root.querySelector('table')).toBeNull();
    expect(root.querySelector('.graficos')).toBeNull();
  });

  it('muestra un estado vacío cuando el período no tiene emergencias', async () => {
    const fixture = await crear({ ...DATOS, emergencias: [] });
    expect(fixture.nativeElement.textContent).toContain('No hay emergencias con casos activos en Bonita');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('grafica consorcios y lotes con escalas absolutas distintas', async () => {
    const fixture = await crear();
    const root = fixture.nativeElement as HTMLElement;
    const ofertas = root.querySelectorAll('.barra-emergencia');
    expect(ofertas[0].getAttribute('data-emergencia')).toBe('12');
    expect(parseFloat(root.querySelector<HTMLElement>('.barra-emergencia[data-emergencia="18"] .relleno')!.style.width)).toBeCloseTo(2 / 3 * 100);

    const finalizados = root.querySelector<HTMLElement>('.fila-lotes[data-emergencia="18"] [data-estado="FINALIZADA"]')!;
    expect(finalizados.style.width).toBe('100%');
    const pendientes = root.querySelector<HTMLElement>('.fila-lotes[data-emergencia="12"] [data-estado="PENDIENTE"]')!;
    expect(pendientes.style.width).toBe('20%');
    expect(pendientes.title).toContain('1 lotes ofertados');
    expect(root.querySelector('.fila-lotes[data-emergencia="12"] .composicion')?.textContent).toContain('Adjudicada: 1');
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 5, lotes: 7 });
    expect(root.querySelector('details')?.open).toBe(false);
  });

  it('permite filtrar desde las barras y actualiza todos los gráficos y sus totales', async () => {
    const fixture = await crear();
    const root = fixture.nativeElement as HTMLElement;
    root.querySelector<HTMLButtonElement>('.barra-emergencia[data-emergencia="18"]')!.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.barra-emergencia')).toHaveLength(1);
    expect(root.querySelectorAll('.fila-lotes')).toHaveLength(1);
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 2, lotes: 5 });
    expect(root.querySelector('.leyenda')?.textContent).not.toContain('Pendiente');
    root.querySelector<HTMLButtonElement>('.barra-emergencia[data-emergencia="18"]')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.barra-emergencia[data-emergencia="12"]')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.emergenciaSeleccionada()).toBe('12');
    expect(root.querySelectorAll('.leyenda li')).toHaveLength(2);
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 3, lotes: 2 });
  });

  it('incluye las emergencias sin conjuntas y representa cero lotes sin segmentos artificiales', async () => {
    const fixture = await crear({ ...DATOS, emergencias: [
      { ...DATOS.emergencias[0], ofertasConjuntas: 2, ofertasConjuntasSinLotes: 2, lotesOfertados: 0, lotesPorEstado: {} },
      { ...DATOS.emergencias[1], ofertasConjuntas: 0, ofertasConjuntasSinLotes: 0, lotesOfertados: 0, lotesPorEstado: {} },
    ] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.barra-emergencia')).toHaveLength(2);
    expect(root.querySelectorAll('.fila-lotes')).toHaveLength(2);
    expect(root.querySelectorAll('.segmento')).toHaveLength(0);
    expect(root.querySelector<HTMLElement>('.barra-emergencia[data-emergencia="12"] .relleno')!.style.width).toBe('0%');
    expect(root.querySelector('.aviso-lotes')?.textContent).toContain('no tienen lotes ofertados');
    expect(root.textContent).not.toContain('NaN');
  });

  it('excluye los casos no encontrados, sin asociar y cualquier estado distinto de Activo de gráficos y totales', async () => {
    const excluidas = ['CASO_NO_ENCONTRADO', 'SIN_CASO_ASOCIADO', 'FINALIZADO', 'SUSPENDIDO', 'BONITA_NO_DISPONIBLE'];
    const fixture = await crear({ ...DATOS, emergencias: [
      ...DATOS.emergencias,
      ...excluidas.map((estadoBonita, i) => ({
        ...DATOS.emergencias[0], emergenciaId: 90 + i, estadoBonita,
        ofertasConjuntas: 100, lotesOfertados: 100, lotesPorEstado: { FINALIZADA: 100 },
      })),
    ] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.barra-emergencia')).toHaveLength(2);
    expect(root.querySelectorAll('.fila-lotes')).toHaveLength(2);
    expect(root.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 5, lotes: 7 });
    expect(root.textContent).not.toContain('Caso no encontrado');
    expect(root.textContent).not.toContain('Sin caso asociado');
    root.querySelector<HTMLButtonElement>('.barra-emergencia')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('header .acciones button')!.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('muestra ofertas parciales con gráficos y detalle independientes de las conjuntas y solo casos activos', async () => {
    const datos: OfertasParcialesEmergenciasDto = {
      fuente: DATOS.fuente, bonitaDisponible: true, mensaje: null,
      emergencias: [
        { emergenciaId: 12, tipoDesastre: 'Inundación', zonaAfectada: 'Berisso', caseId: 112,
          estadoBonita: 'ACTIVO', ofertasParciales: 3, lotesOfertados: 3,
          lotesPorEstado: { VALIDADA: 1, ADJUDICADA: 2 } },
        { emergenciaId: 18, tipoDesastre: 'Temporal', zonaAfectada: 'La Plata', caseId: 118,
          estadoBonita: 'ACTIVO', ofertasParciales: 1, lotesOfertados: 1,
          lotesPorEstado: { FINALIZADA: 1 } },
        { emergenciaId: 90, tipoDesastre: 'Temporal', zonaAfectada: 'La Plata', caseId: 190,
          estadoBonita: 'FINALIZADO', ofertasParciales: 100, lotesOfertados: 100,
          lotesPorEstado: { FINALIZADA: 100 } },
      ],
    };
    const fixture = await crear(datos, 'parciales');
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#parciales-titulo')?.textContent).toBe('Ofertas parciales por emergencia y estado');
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 4, lotes: 4 });
    expect(root.querySelectorAll('.resumen dt')).toHaveLength(2);
    expect(root.querySelectorAll('.barra-emergencia')).toHaveLength(2);
    expect(root.querySelector('tbody')?.textContent).not.toContain('#90');
    expect(root.querySelector('thead')?.textContent).toContain('Ofertas parciales: Adjudicada');
    expect(root.querySelector('thead')?.textContent).not.toContain('Pendiente de validación');
    const adjudicadas = root.querySelector<HTMLElement>('.fila-lotes[data-emergencia="12"] [data-estado="ADJUDICADA"]')!;
    expect(parseFloat(adjudicadas.style.width)).toBeCloseTo(2 / 3 * 100);
    root.querySelector<HTMLButtonElement>('.barra-emergencia[data-emergencia="18"]')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 1, lotes: 1 });
    expect(root.querySelectorAll('tbody tr')).toHaveLength(1);
    root.querySelector<HTMLButtonElement>('header .acciones button')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.resumen()).toEqual({ ofertas: 4, lotes: 4 });
  });
});
