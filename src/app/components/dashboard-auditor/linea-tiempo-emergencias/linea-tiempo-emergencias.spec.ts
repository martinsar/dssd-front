import { TestBed } from '@angular/core/testing';
import { HitoLineaTiempoDto, LineasTiempoEmergenciasDto } from '../../../models/indicadores.model';
import { LineaTiempoEmergenciasComponent } from './linea-tiempo-emergencias';
import { MOCK_LINEA_TIEMPO } from './linea-tiempo-emergencias.fixture';

const OTRA_EMERGENCIA = {
  ...MOCK_LINEA_TIEMPO.emergencias[0], emergenciaId: 18, caseId: 118, tipoDesastre: 'Temporal',
  primeraOferta: { ...MOCK_LINEA_TIEMPO.emergencias[0].primeraOferta, fechaHora: '2026-11-01T13:00:00', transcurrido: 5 },
  ofertasRecibidas: [{ ...MOCK_LINEA_TIEMPO.emergencias[0].ofertasRecibidas[0], ofertaId: 21,
    recepcion: { ...MOCK_LINEA_TIEMPO.emergencias[0].primeraOferta, fechaHora: '2026-11-01T13:00:00', transcurrido: 5 } }],
  primeraAdjudicacion: { ...MOCK_LINEA_TIEMPO.emergencias[0].primeraAdjudicacion,
    fecha: '2026-11-02', fechaHora: '2026-11-02T04:00:00', transcurrido: 20 },
};

function ofertaConRecepcion(recepcion: HitoLineaTiempoDto) {
  return [{ ...MOCK_LINEA_TIEMPO.emergencias[0].ofertasRecibidas[0], recepcion }];
}

describe('LineaTiempoEmergenciasComponent', () => {
  async function crear(datos: LineasTiempoEmergenciasDto = MOCK_LINEA_TIEMPO) {
    await TestBed.configureTestingModule({ imports: [LineaTiempoEmergenciasComponent] }).compileComponents();
    const fixture = TestBed.createComponent(LineaTiempoEmergenciasComponent);
    fixture.componentRef.setInput('datos', datos);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('dibuja dos recorridos desde el mismo inicio y ubica los hitos según el tiempo transcurrido', async () => {
    const fixture = await crear();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.nodo.inicio')?.getAttribute('cx')).toBe('60');
    expect(root.querySelector('.nodo.oferta')?.getAttribute('cx')).toBe('412');
    expect(root.querySelector('.nodo.adjudicacion')?.getAttribute('cx')).toBe('940');
    expect(root.querySelector('svg')?.getAttribute('aria-label')).toContain('primera oferta: 2 h');
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('2 h');
    expect(root.querySelector('.hito.adjudicacion')?.textContent).toContain('5 h');
    expect(root.textContent).toContain('01/11/2026 10:00:00');
  });

  it('muestra la cronología de demo en minutos e identifica sus fechas simuladas', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const fuente = 'DSSD_DB_DEMO';
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [{
      ...fila, inicio: { ...fila.inicio, fuente },
      primeraOferta: { ...fila.primeraOferta, fuente, transcurrido: 0.1 },
      primeraAdjudicacion: { ...fila.primeraAdjudicacion, fuente, transcurrido: 1.25 },
      ofertasRecibidas: fila.ofertasRecibidas.map((o, i) => ({ ...o,
        recepcion: { ...o.recepcion, fuente, transcurrido: 0.1 + i * 0.1 } })),
    }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('6 min');
    expect(root.querySelector('.hito.adjudicacion')?.textContent).toContain('75 min');
    expect(root.querySelector('.hito.inicio')?.textContent).toContain('Cronología simulada de demo');
    expect(root.querySelector('.hito.inicio')?.textContent).not.toContain('Inicio del caso en Bonita');
    expect(fixture.componentInstance.tiempoEje(1.25)).toBe('75 min');
  });

  it('conserva los días calendario y no inventa una hora cuando un registro solo contiene fecha', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [{
      ...fila, unidadTiempo: 'DIAS_CALENDARIO',
      primeraOferta: { ...fila.primeraOferta, fecha: '2026-11-03', fechaHora: null, transcurrido: 2 },
      ofertasRecibidas: ofertaConRecepcion({ ...fila.primeraOferta, fecha: '2026-11-03', fechaHora: null, transcurrido: 2 }),
      primeraAdjudicacion: { ...fila.primeraAdjudicacion, fecha: '2026-11-05', fechaHora: '2026-11-05T12:00:00', transcurrido: 4 },
    }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.nodo.oferta')?.getAttribute('cx')).toBe('500');
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('2 días calendario');
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('hora no registrada');
    expect(root.querySelector('.precision')?.textContent).toContain('sin precisión horaria');
  });

  it('muestra los hitos pendientes sin dibujarlos como eventos ocurridos al inicio', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const pendiente = { fecha: null, fechaHora: null, transcurrido: null, estado: 'PENDIENTE', fuente: 'DSSD_DB' };
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO,
      emergencias: [{ ...fila, ofertasRecibidas: [], primeraOferta: pendiente, primeraAdjudicacion: pendiente }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.nodo')).toHaveLength(1);
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('Pendiente');
    expect(root.querySelector('.hito.adjudicacion')?.textContent).toContain('Pendiente');
    expect(fixture.componentInstance.maxHoras()).toBe(0);
    expect(root.innerHTML).not.toContain('NaN');
  });

  it('diferencia una duración registrada de cero de un hito pendiente y separa los marcadores coincidentes', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [{ ...fila,
      primeraOferta: { ...fila.primeraOferta, transcurrido: 0 },
      ofertasRecibidas: ofertaConRecepcion({ ...fila.primeraOferta, transcurrido: 0 }),
      primeraAdjudicacion: { ...fila.primeraAdjudicacion, transcurrido: 0 },
    }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.nodo.oferta')?.getAttribute('cx')).toBe('60');
    expect(root.querySelector('.nodo.adjudicacion')?.getAttribute('cx')).toBe('60');
    expect(root.querySelector('.nodo.oferta')?.getAttribute('cy')).toBe('85');
    expect(root.querySelector('.nodo.adjudicacion')?.getAttribute('cy')).toBe('129');
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('0 h');
  });

  it('informa fechas desconocidas o inconsistentes sin crear marcadores ni duraciones', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [{ ...fila,
      primeraOferta: { ...fila.primeraOferta, fecha: null, fechaHora: null, transcurrido: null, estado: 'SIN_FECHA' },
      ofertasRecibidas: ofertaConRecepcion({ ...fila.primeraOferta, fecha: null, fechaHora: null, transcurrido: null, estado: 'SIN_FECHA' }),
      primeraAdjudicacion: { ...fila.primeraAdjudicacion, transcurrido: null, estado: 'FECHA_INCONSISTENTE' },
    }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.hito.oferta')?.textContent).toContain('Fecha no disponible');
    expect(root.querySelector('.hito.adjudicacion')?.textContent).toContain('Fecha fuera de orden');
    expect(root.querySelectorAll('.nodo')).toHaveLength(1);
  });

  it('incluye solo casos activos y explica los estados vacío y sin conexión', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [
      fila, { ...fila, emergenciaId: 90, estadoBonita: 'FINALIZADO' },
      { ...fila, emergenciaId: 91, estadoBonita: 'CASO_NO_ENCONTRADO' },
    ] });
    expect(fixture.nativeElement.querySelectorAll('.emergencia')).toHaveLength(1);
    fixture.componentRef.setInput('datos', { ...MOCK_LINEA_TIEMPO, emergencias: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay emergencias con casos activos');
    fixture.componentRef.setInput('datos', { ...MOCK_LINEA_TIEMPO, bonitaDisponible: false });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain('No se pueden confirmar los casos activos');
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
  });

  it('selecciona una emergencia inicialmente y cambia la única línea visible y su escala desde el selector', async () => {
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO,
      emergencias: [...MOCK_LINEA_TIEMPO.emergencias, OTRA_EMERGENCIA,
        { ...OTRA_EMERGENCIA, emergenciaId: 90, estadoBonita: 'FINALIZADO' }] });
    const root = fixture.nativeElement as HTMLElement;
    const selector = root.querySelector<HTMLSelectElement>('#linea-tiempo-emergencia')!;
    expect(selector.options).toHaveLength(2);
    expect(root.querySelectorAll('.emergencia')).toHaveLength(1);
    expect(root.querySelector('.emergencia')?.getAttribute('data-emergencia')).toBe('12');
    expect(fixture.componentInstance.maxHoras()).toBe(5);

    selector.selectedIndex = 1;
    selector.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(root.querySelectorAll('.emergencia')).toHaveLength(1);
    expect(root.querySelectorAll('svg')).toHaveLength(1);
    expect(root.querySelector('.emergencia')?.getAttribute('data-emergencia')).toBe('18');
    expect(fixture.componentInstance.maxHoras()).toBe(20);
    expect(root.querySelector('.nodo.oferta')?.getAttribute('cx')).toBe('280');
    expect(root.querySelector('.hito.adjudicacion')?.textContent).toContain('20 h');
  });

  it('conserva la selección al actualizar datos y elige otra emergencia si la seleccionada deja de estar disponible', async () => {
    const disponibles = { ...MOCK_LINEA_TIEMPO, emergencias: [...MOCK_LINEA_TIEMPO.emergencias, OTRA_EMERGENCIA] };
    const fixture = await crear(disponibles);
    const root = fixture.nativeElement as HTMLElement;
    const selector = root.querySelector<HTMLSelectElement>('#linea-tiempo-emergencia')!;
    selector.selectedIndex = 1;
    selector.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    fixture.componentRef.setInput('datos', { ...disponibles });
    fixture.detectChanges();
    expect(root.querySelector('.emergencia')?.getAttribute('data-emergencia')).toBe('18');

    fixture.componentRef.setInput('datos', MOCK_LINEA_TIEMPO);
    fixture.detectChanges();
    expect(root.querySelectorAll('.emergencia')).toHaveLength(1);
    expect(root.querySelector('.emergencia')?.getAttribute('data-emergencia')).toBe('12');

    fixture.componentRef.setInput('datos', { ...MOCK_LINEA_TIEMPO, emergencias: [] });
    fixture.detectChanges();
    expect(root.querySelector('svg')).toBeNull();
    expect(root.querySelector('select')).toBeNull();
    expect(fixture.componentInstance.emergenciaIdSeleccionada()).toBeNull();
  });

  it('dibuja todas las ofertas sin superponer las coincidentes y amplía la escala si llegan ofertas después de la adjudicación', async () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const oferta = fila.ofertasRecibidas[0];
    const desconocida = { ...oferta.recepcion, fecha: null, fechaHora: null, transcurrido: null, estado: 'SIN_FECHA' };
    const fixture = await crear({ ...MOCK_LINEA_TIEMPO, emergencias: [{ ...fila,
      primeraOferta: desconocida,
      ofertasRecibidas: [oferta,
        { ...oferta, ofertaId: 13, ofertaConjuntaId: 99, organizacion: 'Cáritas' },
        { ...oferta, ofertaId: 12, estadoOferta: 'RETIRADA', recepcion: {
          ...oferta.recepcion, fechaHora: '2026-11-01T18:00:00', transcurrido: 10 } },
        { ...oferta, ofertaId: 14, recepcion: desconocida },
      ],
    }] });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.nodo.oferta')).toHaveLength(3);
    expect(root.querySelectorAll('.detalle-ofertas tbody tr')).toHaveLength(4);
    const a = root.querySelector('.nodo.oferta[data-oferta="11"]')!;
    const b = root.querySelector('.nodo.oferta[data-oferta="13"]')!;
    expect(a.getAttribute('cx')).toBe(b.getAttribute('cx'));
    expect(a.getAttribute('cy')).not.toBe(b.getAttribute('cy'));
    expect(root.querySelector('.nodo.oferta[data-oferta="12"]')?.getAttribute('cx')).toBe('940');
    expect(root.querySelector('.nodo.adjudicacion')?.getAttribute('cx')).toBe('500');
    expect(root.querySelector('.detalle-ofertas tr[data-oferta="13"]')?.textContent).toContain('Conjunta #99');
    expect(root.querySelector('.detalle-ofertas tr[data-oferta="14"]')?.textContent).toContain('Fecha no disponible');
    expect(root.querySelector('.nodo.oferta[data-oferta="14"]')).toBeNull();
    expect(fixture.componentInstance.totalOfertas()).toBe(4);
  });
});
