import { TestBed } from '@angular/core/testing';
import { IndicadoresDto } from '../models/indicadores.model';
import { ExportacionAuditorService } from './exportacion-auditor.service';
import { MOCK_LINEA_TIEMPO } from '../components/dashboard-auditor/linea-tiempo-emergencias/linea-tiempo-emergencias.fixture';
import { VistaTablero } from '../shared/reporte-auditor';
import { MOCK_DATA } from './exportacion-auditor.fixture';

describe('ExportacionAuditorService', () => {
  let service: ExportacionAuditorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExportacionAuditorService);
  });

  it('debería construir el nombre de archivo con el período', () => {
    expect(service.construirNombreArchivo('indicadores-auditoria', 'csv', MOCK_DATA)).toBe(
      'indicadores-auditoria_2026-11-01_a_2026-11-23.csv',
    );
  });

  it('debería generar JSON estructurado válido', () => {
    const json = service.generarJson(MOCK_DATA);
    const parsed = JSON.parse(json) as IndicadoresDto;
    expect(parsed.totales.suministrosMovilizados).toBe(500);
    expect(parsed.estadosCasosBonita.casosFinalizados).toBe(1);
    expect(parsed.ofertasConjuntasPorEmergencia.emergencias[0].lotesPorEstado['FINALIZADA']).toBe(5);
    expect(parsed.ofertasParcialesPorEmergencia.emergencias[0].ofertasParciales).toBe(3);
    expect(parsed.lineaTiempoEmergencias.emergencias[0].primeraOferta.transcurrido).toBe(2);
  });

  it('debería generar CSV completo escapando comas y comillas', () => {
    const csv = service.generarCsvCompleto(MOCK_DATA);
    expect(csv).toContain('Seccion,Fuente,Item,Metrica,Valor,Detalle');
    expect(csv).toContain('"Agua potable, bidones ""5L"""');
    expect(csv).toContain('Bonita - Actividad Usuarios');
    expect(csv).toContain('Lotes ofertados: Finalizada,5,caso=118; estadoBonita=Activo');
    expect(csv).toContain('Ofertas parciales: Adjudicada,2,caso=112; estadoBonita=Activo');
    expect(csv).toContain('Hasta primera adjudicacion,5,unidad=HORAS');
  });

  it('debería generar CSV por tabla específica', () => {
    const csvCobertura = service.generarCsvTabla('cobertura', MOCK_DATA);
    expect(csvCobertura).toContain('Cobertura Necesidades,DSSD_DB,Global,Unidades requeridas,600');
    expect(csvCobertura).toContain('Cobertura por Recurso,DSSD_DB,Agua potable,Cobertura adjudicada (%),83.3,req=600; ofe=550; adj=500');

    const csvOngs = service.generarCsvTabla('ranking-ongs', MOCK_DATA);
    expect(csvOngs).toContain('Cruz Roja & Asociados');
  });

  it('debería generar XML válido escapando caracteres especiales', () => {
    const xml = service.generarXml(MOCK_DATA);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('Cruz Roja &amp; Asociados');
    expect(xml).toContain('<indicadoresAuditoria>');
    expect(xml).toContain('</indicadoresAuditoria>');
    expect(xml).toContain('<ofertasConjuntasPorEmergencia>');
    expect(xml).toContain('<FINALIZADA>5</FINALIZADA>');
    expect(xml).toContain('<ofertasParcialesPorEmergencia>');
    expect(xml).toContain('<lineaTiempoEmergencias>');
  });

  it('exporta conjuntas únicas y todos los estados de sus lotes con el estado de Bonita', () => {
    const csv = service.generarCsvTabla('conjuntas-emergencias', MOCK_DATA);
    const filas = csv.split('\r\n');
    expect(filas).toHaveLength(2);
    expect(filas[0]).toContain('Ofertas conjuntas,Total de lotes ofertados');
    expect(filas[0]).toContain('Lotes ofertados: Retirada');
    expect(filas[1]).toContain('18,Temporal,La Plata,118,Activo,2,5,');
    expect(csv).not.toContain('Conjuntas sin lotes');
    expect(filas[1]).toContain('DSSD_DB + BONITA_API,true,');
  });

  it('exporta las ofertas individuales por emergencia y estado en la tabla de parciales', () => {
    const csv = service.generarCsvTabla('parciales-emergencias', MOCK_DATA);
    expect(csv).toContain('Ofertas parciales: Validada');
    expect(csv).toContain('Ofertas parciales: Adjudicada');
    expect(csv).toContain('12,Inundación,Berisso,112,Activo,3,');
    expect(csv).not.toContain('Ofertas conjuntas');
  });

  it('exporta fechas, precisión y ambas duraciones de la línea de tiempo sin convertir pendientes en cero', () => {
    const csv = service.generarCsvTabla('linea-tiempo-emergencias', MOCK_DATA);
    expect(csv).toContain('Unidad de tiempo,Inicio,Fuente del inicio');
    expect(csv).toContain('HORAS,2026-11-01T08:00:00,BONITA_API,11,7,PARCIAL,,Cruz Roja,Agua,100,VALIDADA,2026-11-01T10:00:00,REGISTRADO,2,2026-11-01T13:00:00,REGISTRADO,5');
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const pendiente = { ...fila.primeraAdjudicacion, fecha: null, fechaHora: null, transcurrido: null, estado: 'PENDIENTE' };
    const datos = { ...MOCK_DATA, lineaTiempoEmergencias: { ...MOCK_LINEA_TIEMPO,
      emergencias: [{ ...fila, primeraAdjudicacion: pendiente }] } };
    expect(service.generarCsvTabla('linea-tiempo-emergencias', datos)).toContain(',PENDIENTE,,');
  });

  it('exporta una fila por cada oferta de la línea de tiempo, incluso si comparten fecha', () => {
    const fila = MOCK_LINEA_TIEMPO.emergencias[0];
    const datos = { ...MOCK_DATA, lineaTiempoEmergencias: { ...MOCK_LINEA_TIEMPO, emergencias: [{ ...fila,
      ofertasRecibidas: [...fila.ofertasRecibidas, { ...fila.ofertasRecibidas[0], ofertaId: 12, ofertaConjuntaId: 99 }],
    }] } };
    const csv = service.generarCsvTabla('linea-tiempo-emergencias', datos);
    expect(csv.split('\r\n')).toHaveLength(3);
    expect(csv).toContain('11,7,PARCIAL,');
    expect(csv).toContain('12,7,CONJUNTA,99,');
    expect(service.generarCsvCompleto(datos)).toContain('Oferta #12,Recepcion de oferta,2,');
    expect(JSON.parse(service.generarJson(datos)).lineaTiempoEmergencias.emergencias[0].ofertasRecibidas).toHaveLength(2);
    expect(service.generarXml(datos)).toContain('<ofertasRecibidas>');
  });

  const formatos = [
    { nombre: 'JSON', generar: (s: ExportacionAuditorService, vista: VistaTablero) => s.generarJson(MOCK_DATA, vista),
      operacion: '"totales"', proceso: '"estadosCasosBonita"' },
    { nombre: 'CSV', generar: (s: ExportacionAuditorService, vista: VistaTablero) => s.generarCsv(MOCK_DATA, vista),
      operacion: 'Totales,DSSD_DB', proceso: 'Bonita - Estados Casos,BONITA_API' },
    { nombre: 'XML', generar: (s: ExportacionAuditorService, vista: VistaTablero) => s.generarXml(MOCK_DATA, vista),
      operacion: '<totales>', proceso: '<estadosCasosBonita>' },
  ];

  for (const formato of formatos) {
    it(`limita ${formato.nombre} a los indicadores de la vista aplicada`, () => {
      const operacion = formato.generar(service, 'operacion');
      expect(operacion).toContain(formato.operacion);
      expect(operacion).not.toContain(formato.proceso);
      expect(operacion).not.toContain('BONITA_API');
      const procesos = formato.generar(service, 'bonita');
      expect(procesos).toContain(formato.proceso);
      expect(procesos).not.toContain(formato.operacion);
      const completa = formato.generar(service, 'todos');
      expect(completa).toContain(formato.operacion);
      expect(completa).toContain(formato.proceso);
      for (const contenido of [operacion, procesos, completa]) {
        expect(contenido).toContain(MOCK_DATA.desde!);
        expect(contenido).toContain(MOCK_DATA.hasta!);
        expect(contenido).toContain('Fecha de registro de la emergencia');
      }
    });
  }

  it('elimina de los tres formatos los indicadores retirados del dashboard', () => {
    const json = JSON.parse(service.generarJson(MOCK_DATA));
    const xml = new DOMParser().parseFromString(service.generarXml(MOCK_DATA), 'application/xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    for (const campo of ['ofertasConjuntas', 'tiemposPorEtapa', 'cuellosDeBotellaBonita',
      'tiemposResolucionCruzados', 'tiemposEsperaVsEjecucionBonita']) {
      expect(json).not.toHaveProperty(campo);
      expect(json.fuentesPorSeccion).not.toHaveProperty(campo);
      expect(xml.querySelector(`indicadoresAuditoria > ${campo}`)).toBeNull();
    }
    const csv = service.generarCsv(MOCK_DATA);
    for (const seccion of ['Ofertas Conjuntas,', 'Bonita - Tiempos Etapa', 'Bonita - Cuellos de Botella',
      'Bonita - Espera vs Ejecucion', 'Bonita - Tiempos por Gravedad', 'Bonita - Tiempos por Desastre']) {
      expect(csv).not.toContain(seccion);
    }
    expect(json.ofertasConjuntasPorEmergencia.emergencias[0]).not.toHaveProperty('ofertasConjuntasSinLotes');
  });

  it('exporta un único indicador con el mismo alcance en JSON, CSV y XML', () => {
    const json = JSON.parse(service.generarJson(MOCK_DATA, 'operacion', 'gravedad'));
    expect(json.vista).toBe('operacion');
    expect(json.seleccion).toBe('gravedad');
    expect(json.fuente).toBe('DSSD_DB');
    expect(json.emergenciasPorGravedad).toEqual(MOCK_DATA.emergenciasPorGravedad);
    expect(Object.keys(json.fuentesPorSeccion)).toEqual(['emergenciasPorGravedad']);
    expect(json).not.toHaveProperty('totales');
    expect(json).not.toHaveProperty('emergenciasPorEtapa');
    const csv = service.generarCsv(MOCK_DATA, 'operacion', 'gravedad');
    expect(csv).toContain('Emergencias por Gravedad,DSSD_DB,Crítico,Emergencias,2');
    expect(csv).not.toContain('Totales,DSSD_DB');
    expect(csv).not.toContain('Emergencias por Etapa,DSSD_DB');
    const xml = new DOMParser().parseFromString(service.generarXml(MOCK_DATA, 'operacion', 'gravedad'), 'application/xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    expect(xml.querySelector('indicadoresAuditoria > emergenciasPorGravedad item cantidad')?.textContent).toBe('2');
    expect(xml.querySelector('indicadoresAuditoria > totales')).toBeNull();
  });

  it('rechaza un indicador que no pertenece a la vista para todos los formatos', () => {
    expect(() => service.generarJson(MOCK_DATA, 'bonita', 'cobertura')).toThrow('vista aplicada');
    expect(() => service.generarCsv(MOCK_DATA, 'bonita', 'cobertura')).toThrow('vista aplicada');
    expect(() => service.generarXml(MOCK_DATA, 'bonita', 'cobertura')).toThrow('vista aplicada');
  });

  it('conserva solo los casos activos visibles sin modificar la respuesta original', () => {
    const datos: IndicadoresDto = {
      ...MOCK_DATA,
      ofertasConjuntasPorEmergencia: { ...MOCK_DATA.ofertasConjuntasPorEmergencia, emergencias: [
        ...MOCK_DATA.ofertasConjuntasPorEmergencia.emergencias,
        { ...MOCK_DATA.ofertasConjuntasPorEmergencia.emergencias[0], emergenciaId: 900,
          tipoDesastre: 'FUERA_DE_LA_VISTA', estadoBonita: 'FINALIZADO' },
      ] },
      ofertasParcialesPorEmergencia: { ...MOCK_DATA.ofertasParcialesPorEmergencia, emergencias: [
        ...MOCK_DATA.ofertasParcialesPorEmergencia.emergencias,
        { ...MOCK_DATA.ofertasParcialesPorEmergencia.emergencias[0], emergenciaId: 901,
          tipoDesastre: 'FUERA_DE_LA_VISTA', estadoBonita: 'SIN_CASO_ASOCIADO' },
      ] },
      lineaTiempoEmergencias: { ...MOCK_LINEA_TIEMPO, emergencias: [
        ...MOCK_LINEA_TIEMPO.emergencias,
        { ...MOCK_LINEA_TIEMPO.emergencias[0], emergenciaId: 902,
          tipoDesastre: 'FUERA_DE_LA_VISTA', estadoBonita: 'CASO_NO_ENCONTRADO' },
      ] },
    };
    const original = JSON.stringify(datos);
    for (const contenido of [service.generarJson(datos), service.generarCsv(datos), service.generarXml(datos),
      service.generarCsv(datos, 'bonita', 'linea-tiempo-emergencias'),
      service.generarCsv(datos, 'bonita', 'parciales-emergencias'),
      service.generarCsv(datos, 'bonita', 'conjuntas-emergencias')]) {
      expect(contenido).not.toContain('FUERA_DE_LA_VISTA');
    }
    expect(JSON.stringify(datos)).toBe(original);
  });

  it('no exporta filas cuya condición activa no se puede confirmar cuando Bonita está caído', () => {
    const datos = { ...MOCK_DATA, ofertasParcialesPorEmergencia: {
      ...MOCK_DATA.ofertasParcialesPorEmergencia, bonitaDisponible: false, mensaje: 'Servicio no disponible',
    } };
    const json = JSON.parse(service.generarJson(datos, 'bonita', 'parciales-emergencias'));
    expect(json.ofertasParcialesPorEmergencia.bonitaDisponible).toBe(false);
    expect(json.ofertasParcialesPorEmergencia.mensaje).toBe('Servicio no disponible');
    expect(json.ofertasParcialesPorEmergencia.emergencias).toEqual([]);
    expect(service.generarCsv(datos, 'bonita', 'parciales-emergencias')).not.toContain('Berisso');
    expect(service.generarXml(datos, 'bonita', 'parciales-emergencias')).not.toContain('Berisso');
  });

  it('incluye el período y la vista aplicados en cada fila del CSV de detalle', () => {
    const csv = service.generarCsv(MOCK_DATA, 'bonita', 'linea-tiempo-emergencias');
    const [encabezado, fila] = csv.split('\r\n');
    expect(encabezado).toContain('Desde aplicado,Hasta aplicado,Vista aplicada,Indicador exportado');
    expect(fila).toContain(',2026-11-01,2026-11-23,Procesos (Bonita),Tiempo hasta la primera oferta y la adjudicación,Fecha de registro de la emergencia');
  });
});
