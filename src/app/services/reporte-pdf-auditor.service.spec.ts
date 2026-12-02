import { TestBed } from '@angular/core/testing';
import { crearHtmlReporteAuditor } from '../shared/reporte-auditor-impresion';
import { OPCIONES_EXPORTACION, SeleccionExportacion, VistaTablero } from '../shared/reporte-auditor';
import { MOCK_DATA } from './exportacion-auditor.fixture';
import { ReportePdfAuditorService } from './reporte-pdf-auditor.service';

function reporte(vista: VistaTablero, seleccion: SeleccionExportacion, datos = MOCK_DATA) {
  return new DOMParser().parseFromString(crearHtmlReporteAuditor(datos, vista, seleccion), 'text/html');
}

describe('Reporte PDF del auditor', () => {
  it('imprime únicamente el indicador seleccionado con período, fuente y diseño A4 propio', () => {
    const doc = reporte('operacion', 'gravedad');
    const secciones = doc.querySelectorAll('[data-indicador]');
    expect(secciones).toHaveLength(1);
    expect(secciones[0].getAttribute('data-indicador')).toBe('gravedad');
    expect(doc.querySelector('h1')?.textContent).toBe('Emergencias por Gravedad');
    expect(doc.querySelector('.metadatos')?.textContent).toContain('01/11/2026 al 23/11/2026');
    expect(doc.querySelector('.metadatos')?.textContent).toContain('RescueSync - Base local');
    expect(doc.querySelector('tbody')?.textContent).toContain('Crítico');
    expect(doc.querySelector('style')?.textContent).toContain('size: A4');
    expect(doc.querySelector('style')?.textContent).toContain('counter(pages)');
    expect(doc.querySelector('style')?.textContent).toContain('table-header-group');
    expect(doc.querySelector('.filter-bar, .navbar, .export-bar, select, button')).toBeNull();
    expect(doc.body.textContent).not.toContain('Suministros Movilizados por Tipo');
  });

  it('respeta las vistas completa, operación y procesos cuando se eligen todos sus indicadores', () => {
    for (const [vista, cantidad] of [['todos', 13], ['operacion', 8], ['bonita', 5]] as const) {
      const doc = reporte(vista, 'vista');
      expect(doc.querySelectorAll('[data-indicador]')).toHaveLength(cantidad);
      expect(!!doc.querySelector('[data-indicador="proyectos"]')).toBe(vista !== 'bonita');
      expect(!!doc.querySelector('[data-indicador="bonita-estados"]')).toBe(vista !== 'operacion');
      expect(doc.body.textContent).not.toContain('undefined');
      expect(doc.body.textContent).not.toContain('NaN');
    }
  });

  it('genera contenido para cada indicador y rechaza selecciones de otra vista', () => {
    for (const opcion of OPCIONES_EXPORTACION) {
      const doc = reporte(opcion.vista, opcion.id);
      expect(doc.querySelector('h2')?.textContent).toBe(opcion.etiqueta);
      expect(doc.querySelector('tbody, .metricas')).not.toBeNull();
      expect(doc.querySelectorAll('[data-indicador]')).toHaveLength(1);
    }
    expect(() => reporte('operacion', 'bonita-estados')).toThrow('vista aplicada');
  });

  it('repite la información de cada oferta y conserva pendientes y cronologías de demo', () => {
    const fila = MOCK_DATA.lineaTiempoEmergencias.emergencias[0];
    const pendiente = { ...fila.primeraAdjudicacion, fecha: null, fechaHora: null, transcurrido: null, estado: 'PENDIENTE' };
    const doc = reporte('bonita', 'linea-tiempo-emergencias', { ...MOCK_DATA,
      lineaTiempoEmergencias: { ...MOCK_DATA.lineaTiempoEmergencias, emergencias: [{
        ...fila, inicio: { ...fila.inicio, fuente: 'DSSD_DB_DEMO' }, observacion: 'Cronología simulada para demo.',
        primeraOferta: { ...fila.primeraOferta, transcurrido: 0.1, fuente: 'DSSD_DB_DEMO' },
        primeraAdjudicacion: pendiente,
        ofertasRecibidas: [0.1, 0.25].map((t, i) => ({ ...fila.ofertasRecibidas[0], ofertaId: 101 + i,
          recepcion: { ...fila.primeraOferta, transcurrido: t, fuente: 'DSSD_DB_DEMO' } })),
      }] },
    });
    expect(doc.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(doc.querySelector('tbody')?.textContent).toContain('#101');
    expect(doc.querySelector('tbody')?.textContent).toContain('#102');
    expect(doc.querySelector('tbody')?.textContent).toContain('6 min');
    expect(doc.querySelector('tbody')?.textContent).toContain('15 min');
    expect(doc.querySelector('[data-hito="adjudicacion"] strong')?.textContent).toBe('Pendiente');
    expect(doc.querySelector('.aviso')?.textContent).toContain('simulada');
    expect(doc.querySelector('[data-hito="inicio"]')?.textContent).toContain('Cronología simulada de demo');
    expect(doc.querySelector('svg')).not.toBeNull();
  });

  it('excluye casos no activos y muestra un aviso cuando Bonita no puede confirmar los datos', () => {
    const datos = { ...MOCK_DATA, ofertasConjuntasPorEmergencia: { ...MOCK_DATA.ofertasConjuntasPorEmergencia,
      emergencias: [...MOCK_DATA.ofertasConjuntasPorEmergencia.emergencias, {
        ...MOCK_DATA.ofertasConjuntasPorEmergencia.emergencias[0], emergenciaId: 901,
        tipoDesastre: 'CASO_EXCLUIDO', estadoBonita: 'FINALIZADO',
      }],
    } };
    expect(reporte('bonita', 'conjuntas-emergencias', datos).body.textContent).not.toContain('CASO_EXCLUIDO');
    const doc = reporte('bonita', 'conjuntas-emergencias', { ...datos,
      ofertasConjuntasPorEmergencia: { ...datos.ofertasConjuntasPorEmergencia, bonitaDisponible: false, mensaje: 'Servicio interrumpido' },
    });
    expect(doc.querySelector('.aviso')?.textContent).toContain('Servicio interrumpido');
    expect(doc.querySelector('table')).toBeNull();
  });

  it('escapa los textos libres para que no puedan inyectar HTML en el documento', () => {
    const malicioso = '<img src="x" onerror="alert(1)"><script>alert(1)</script>';
    const doc = reporte('operacion', 'ranking-ongs', { ...MOCK_DATA,
      rankingOngs: { ...MOCK_DATA.rankingOngs, organizaciones: [{ ...MOCK_DATA.rankingOngs.organizaciones[0], organizacionNombre: malicioso }] },
    });
    expect(doc.querySelector('img, script')).toBeNull();
    expect(doc.querySelector('tbody')?.textContent).toContain(malicioso);
  });
});

describe('ReportePdfAuditorService', () => {
  const tituloAnterior = document.title;
  afterEach(() => {
    document.querySelectorAll('iframe[data-reporte-auditor]').forEach((marco) => marco.remove());
    document.title = tituloAnterior;
    vi.restoreAllMocks();
  });

  it('imprime un documento aislado y lo elimina al cerrar el diálogo de impresión', async () => {
    TestBed.configureTestingModule({});
    const servicio = TestBed.inject(ReportePdfAuditorService);
    const pendiente = servicio.imprimir(MOCK_DATA, 'operacion', 'gravedad');
    const marco = document.querySelector<HTMLIFrameElement>('iframe[data-reporte-auditor]')!;
    expect(marco.srcdoc).toContain('Emergencias por Gravedad');
    expect(marco.srcdoc).not.toContain('data-indicador="proyectos"');
    const ventana = marco.contentWindow!;
    const imprimir = vi.spyOn(ventana, 'print').mockImplementation(() => {});
    vi.spyOn(ventana, 'focus').mockImplementation(() => {});
    marco.contentDocument!.body.innerHTML = '<main class="documento"></main>';
    marco.dispatchEvent(new Event('load'));
    await pendiente;
    expect(imprimir).toHaveBeenCalledOnce();
    expect(document.title).toContain('operacion-gravedad-2026-11-01-a-2026-11-23');
    ventana.dispatchEvent(new Event('afterprint'));
    expect(document.querySelector('iframe[data-reporte-auditor]')).toBeNull();
    expect(document.title).toBe(tituloAnterior);
  });
});
