import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { IndicadoresDto } from '../../models/indicadores.model';
import { AuthService } from '../../core/auth/auth.service';
import { ExportacionAuditorService } from '../../services/exportacion-auditor.service';
import { ReportePdfAuditorService } from '../../services/reporte-pdf-auditor.service';
import { DashboardAuditorComponent } from './dashboard-auditor';
import { MOCK_LINEA_TIEMPO } from './linea-tiempo-emergencias/linea-tiempo-emergencias.fixture';

const MOCK_INDICADORES: IndicadoresDto = {
  lineaTiempoEmergencias: MOCK_LINEA_TIEMPO,
  fuente: 'DSSD_DB + BONITA_API',
  fuentesPorSeccion: {
    totales: 'DSSD_DB',
    proyectos: 'DSSD_DB',
    suministrosPorTipo: 'DSSD_DB',
    emergenciasPorEtapa: 'DSSD_DB',
    emergenciasPorGravedad: 'DSSD_DB',
    ofertasPorEstado: 'DSSD_DB',
    ofertasConjuntas: 'DSSD_DB',
    coberturaNecesidades: 'DSSD_DB',
    rankingOngs: 'DSSD_DB',
    tiemposPorEtapa: 'BONITA_API',
    cuellosDeBotellaBonita: 'BONITA_API',
    tiemposResolucionCruzados: 'DSSD_DB + BONITA_API',
    actividadUsuariosBonita: 'BONITA_API',
    estadosCasosBonita: 'BONITA_API',
    tiemposEsperaVsEjecucionBonita: 'BONITA_API',
  },
  generadoEn: '2026-11-22T00:00:00',
  desde: null,
  hasta: null,
  totales: {
    fuente: 'DSSD_DB',
    emergencias: 5,
    convocatoriasPublicadas: 4,
    ofertasRecibidas: 12,
    ofertasAdjudicadas: 8,
    proyectosEnCurso: 2,
    proyectosFinalizados: 2,
    suministrosMovilizados: 1450,
  },
  proyectos: {
    fuente: 'DSSD_DB',
    enCurso: 2,
    finalizados: 2,
    sinProyecto: 1,
    porcentajeFinalizados: 50,
    duracionPromedioFinalizadosHoras: 18.5,
  },
  suministrosPorTipo: [
    { etiqueta: 'Agua potable', cantidad: 1000 },
    { etiqueta: 'Raciones de alimento', cantidad: 450 },
  ],
  emergenciasPorEtapa: [
    { etiqueta: 'CONVOCATORIA_ABIERTA', cantidad: 2 },
    { etiqueta: 'FINALIZADA', cantidad: 3 },
  ],
  emergenciasPorGravedad: [
    { etiqueta: 'Crítico', cantidad: 2 },
    { etiqueta: 'Alto', cantidad: 3 },
  ],
  ofertasPorEstado: [
    { etiqueta: 'ADJUDICADA', cantidad: 8 },
    { etiqueta: 'PENDIENTE', cantidad: 4 },
  ],
  ofertasConjuntas: {
    fuente: 'DSSD_DB',
    ofertasAdjudicadas: 8,
    adjudicadasEnConjunta: 3,
    porcentajeOfertas: 37.5,
    unidadesAdjudicadas: 1450,
    unidadesEnConjunta: 600,
    porcentajeUnidades: 41.4,
    emergenciasConAdjudicacion: 4,
    emergenciasConConsorcio: 2,
    porcentajeEmergenciasConConsorcio: 50,
  },
  ofertasParcialesPorEmergencia: {
    fuente: 'DSSD_DB + BONITA_API', bonitaDisponible: true, mensaje: null,
    emergencias: [{
      emergenciaId: 12, tipoDesastre: 'Inundación', zonaAfectada: 'Berisso', caseId: 112,
      estadoBonita: 'ACTIVO', ofertasParciales: 3, lotesOfertados: 3,
      lotesPorEstado: { VALIDADA: 1, ADJUDICADA: 2 },
    }],
  },
  ofertasConjuntasPorEmergencia: {
    fuente: 'DSSD_DB + BONITA_API',
    bonitaDisponible: true,
    mensaje: null,
    emergencias: [{
      emergenciaId: 18, tipoDesastre: 'Temporal', zonaAfectada: 'La Plata', caseId: 118,
      estadoBonita: 'ACTIVO', ofertasConjuntas: 2, ofertasConjuntasSinLotes: 0,
      lotesOfertados: 5, lotesPorEstado: { FINALIZADA: 5 },
    }],
  },
  coberturaNecesidades: {
    fuente: 'DSSD_DB',
    unidadesRequeridas: 1600,
    unidadesOfertadas: 1550,
    unidadesValidadas: 1500,
    unidadesAdjudicadas: 1450,
    porcentajeCoberturaOfertada: 96.9,
    porcentajeCoberturaAdjudicada: 90.6,
    convocatoriasConReapertura: 1,
    convocatoriasConCoberturaParcial: 1,
    porTipoRecurso: [
      {
        recurso: 'Agua potable',
        unidadesRequeridas: 1000,
        unidadesOfertadas: 1000,
        unidadesAdjudicadas: 1000,
        porcentajeCoberturaAdjudicada: 100,
        fuente: 'DSSD_DB',
      },
    ],
  },
  rankingOngs: {
    fuente: 'DSSD_DB',
    totalOrganizacionesParticipantes: 2,
    organizaciones: [
      {
        organizacionId: 1,
        organizacionNombre: 'Cruz Roja Argentina',
        ofertasPresentadas: 6,
        ofertasAdjudicadas: 5,
        unidadesMovilizadas: 1000,
        participacionesEnConsorcio: 2,
        fuente: 'DSSD_DB',
      },
    ],
  },
  tiemposPorEtapa: {
    disponible: true,
    fuente: 'BONITA_API',
    mensaje: null,
    casosAnalizados: 5,
    casosFinalizadosEnBonita: 2,
    promedioResolucionTotalHoras: 24.5,
    etapas: [
      { etapa: 'Validar ofertas', promedioHoras: 4.2, minHoras: 1.0, maxHoras: 8.5, casos: 5, fuente: 'BONITA_API' },
    ],
  },
  cuellosDeBotellaBonita: {
    disponible: true,
    fuente: 'BONITA_API',
    mensaje: null,
    casosActivosEnBonita: 3,
    totalTareasPendientes: 2,
    pendientesPorEtapa: [
      {
        etapa: 'Adjudicar convocatoria',
        cantidadPendientes: 2,
        esperaPromedioHoras: 6.5,
        esperaMaximaHoras: 11.0,
        fuente: 'BONITA_API',
      },
    ],
  },
  tiemposResolucionCruzados: {
    disponible: true,
    fuente: 'DSSD_DB + BONITA_API',
    mensaje: null,
    porGravedad: [
      { etiqueta: 'Crítico', promedioHoras: 16.0, minHoras: 12.0, maxHoras: 20.0, casos: 2, fuente: 'DSSD_DB + BONITA_API' },
    ],
    porTipoDesastre: [
      { etiqueta: 'Inundación', promedioHoras: 18.0, minHoras: 12.0, maxHoras: 24.0, casos: 3, fuente: 'DSSD_DB + BONITA_API' },
    ],
  },
  actividadUsuariosBonita: {
    disponible: true,
    fuente: 'BONITA_API',
    mensaje: null,
    totalTareasCompletadas: 14,
    usuarios: [{ usuario: 'agente_coordinador_1', tareasCompletadas: 9, promedioHoras: 2.3, fuente: 'BONITA_API' }],
  },
  estadosCasosBonita: {
    disponible: true,
    fuente: 'BONITA_API',
    mensaje: null,
    versionesProcesoDesplegadas: 1,
    casosActivos: 3,
    casosFinalizados: 2,
    tareasFallidas: 0,
    tasaFinalizacionPorcentaje: 40,
    procesos: [{ id: '101', nombre: 'RescueSync', version: '1.0', estadoActivacion: 'ENABLED', fuente: 'BONITA_API' }],
  },
  tiemposEsperaVsEjecucionBonita: {
    disponible: true,
    fuente: 'BONITA_API',
    mensaje: null,
    esperaPromedioGlobalHoras: 3.5,
    ejecucionPromedioGlobalHoras: 1.5,
    porcentajeEsperaGlobal: 70,
    etapas: [
      {
        etapa: 'Validar ofertas',
        esperaPromedioHoras: 3.5,
        ejecucionPromedioHoras: 1.5,
        porcentajeEspera: 70,
        casos: 5,
        fuente: 'BONITA_API',
      },
    ],
  },
};

describe('DashboardAuditorComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 1, 23, 30));
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DashboardAuditorComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
    vi.useRealTimers();
  });

  it('debería mostrar el formulario de login si no hay sesión de auditor', () => {
    const fixture = TestBed.createComponent(DashboardAuditorComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.auth-card')).toBeTruthy();
    expect(compiled.textContent).toContain('Acceso de Auditor');
  });

  it('debería cargar y renderizar los indicadores al iniciar sesión como AUDITOR', () => {
    const auth = TestBed.inject(AuthService);
    const fixture = TestBed.createComponent(DashboardAuditorComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.loginForm.setValue({ username: 'auditor', password: 'bpm' });
    comp.iniciarSesion();

    const loginReq = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush({
      token: 'tok-123',
      expiraEn: '2099-12-31T23:59:59',
      usuario: {
        id: 10,
        username: 'auditor',
        nombre: 'Adrián',
        apellido: 'Auditor',
        rol: 'AUDITOR',
        organizacionId: null,
        organizacionNombre: null,
      },
    });

    expect(auth.rol()).toBe('AUDITOR');

    expect(comp.desde()).toBe('2026-12-01');
    expect(comp.hasta()).toBe('2026-12-11');
    const indReq = httpMock.expectOne(`${environment.apiUrl}/auditor/indicadores?desde=2026-12-01&hasta=2026-12-11`);
    expect(indReq.request.method).toBe('GET');
    indReq.flush(MOCK_INDICADORES);

    fixture.detectChanges();
    expect(comp.vistaActiva()).toBe('operacion');
    expect((fixture.nativeElement as HTMLElement).querySelector('.tab-btn.active')?.textContent).toContain('Operación (DSSD)');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-bonita-metricas')).toBeNull();
    comp.cambiarVista('todos');
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Indicadores Operativos — RescueSync');
    expect(text).toContain('Métricas de Proceso — Bonita BPM');
    expect(text).toContain('Cruz Roja Argentina');
    expect(text).toContain('Agua potable');
    expect(text).toContain('agente_coordinador_1');
    expect(text).toContain('Exportar datos estructurados');
    expect(text).toContain('Datos a exportar');
    expect(text).toContain('JSON');
    expect(text).toContain('CSV');
    expect(text).toContain('XML');
    expect(text).toContain('Ofertas conjuntas por emergencia y estado');
    expect(text).toContain('#18');
    const bloques = fixture.nativeElement.querySelectorAll('app-ofertas-conjuntas-emergencias');
    expect(bloques[0].textContent).toContain('Ofertas parciales por emergencia y estado');
    expect(bloques[0].textContent).toContain('#12');
    expect(bloques[1].textContent).toContain('Ofertas conjuntas por emergencia y estado');
    expect(bloques[1].textContent).toContain('#18');
    const orden = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('app-ofertas-conjuntas-emergencias, app-linea-tiempo-emergencias'));
    expect(orden[2].tagName.toLowerCase()).toBe('app-linea-tiempo-emergencias');
    expect(orden[2].textContent).toContain('Tiempo hasta la primera oferta y la adjudicación');
    const ids = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[id]')).map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('calcula los diez días siguientes con fecha local al cambiar de mes y año', () => {
    vi.setSystemTime(new Date(2026, 11, 25, 23, 55));
    const fixture = TestBed.createComponent(DashboardAuditorComponent);
    expect(fixture.componentInstance.desde()).toBe('2026-12-25');
    expect(fixture.componentInstance.hasta()).toBe('2027-01-04');
  });

  it('muestra el indicador con un aviso si el servicio activo todavía no devuelve su sección', () => {
    sessionStorage.setItem('rescuesync.sesion', JSON.stringify({
      token: 'sesion-prueba',
      usuario: { id: 10, username: 'auditor', nombre: 'Adrián', apellido: 'Auditor', rol: 'AUDITOR' },
    }));
    const fixture = TestBed.createComponent(DashboardAuditorComponent);
    fixture.componentInstance.cambiarVista('bonita');
    fixture.detectChanges();
    const { ofertasConjuntasPorEmergencia, ...respuestaAnterior } = MOCK_INDICADORES;
    httpMock.expectOne(`${environment.apiUrl}/auditor/indicadores?desde=2026-12-01&hasta=2026-12-11`).flush(respuestaAnterior);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Ofertas conjuntas por emergencia y estado');
    expect(root.querySelector('[role="status"]')?.textContent).toContain('No se recibieron datos de este indicador');
    expect(root.querySelector('#conjuntas-titulo')).toBeNull();

    const recargar = Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.includes('Volver a cargar'))!;
    recargar.click();
    httpMock.expectOne(`${environment.apiUrl}/auditor/indicadores?desde=2026-12-01&hasta=2026-12-11`).flush(MOCK_INDICADORES);
    fixture.detectChanges();
    expect(root.querySelector('#conjuntas-titulo')).not.toBeNull();
    expect(root.querySelector('#conjuntas-no-disponible-titulo')).toBeNull();
  });

  function cargarTablero() {
    sessionStorage.setItem('rescuesync.sesion', JSON.stringify({
      token: 'sesion-prueba',
      usuario: { id: 10, username: 'auditor', nombre: 'Adrián', apellido: 'Auditor', rol: 'AUDITOR' },
    }));
    const fixture = TestBed.createComponent(DashboardAuditorComponent);
    fixture.detectChanges();
    const datos = { ...MOCK_INDICADORES, desde: '2026-12-01', hasta: '2026-12-11' };
    httpMock.expectOne(`${environment.apiUrl}/auditor/indicadores?desde=2026-12-01&hasta=2026-12-11`).flush(datos);
    fixture.detectChanges();
    return { fixture, datos, comp: fixture.componentInstance };
  }

  it('renderiza el selector de exportación según la vista y descarta selecciones ocultas', async () => {
    const { fixture, comp } = cargarTablero();
    const opciones = () => Array.from((fixture.nativeElement as HTMLElement)
      .querySelectorAll<HTMLSelectElement>('#indicador-exportacion option')).map((op) => op.value);
    expect(opciones()).toHaveLength(9);
    expect(opciones()).toContain('gravedad');
    expect(opciones()).not.toContain('linea-tiempo-emergencias');
    comp.seleccionarExportacion('gravedad');
    comp.cambiarVista('bonita');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(opciones()).toHaveLength(6);
    expect(opciones()).toContain('bonita-estados');
    expect(opciones()).toContain('parciales-emergencias');
    expect(opciones()).not.toContain('cobertura');
    expect(opciones()).not.toContain('bonita-tiempos');
    expect(comp.seleccionExportacionValida()).toBe('vista');
    comp.cambiarVista('todos');
    fixture.detectChanges();
    expect(opciones()).toHaveLength(14);
  });

  it('exporta la vista y selección actuales con el período cargado aunque se editen fechas sin aplicarlas', () => {
    const { comp, datos } = cargarTablero();
    const service = TestBed.inject(ExportacionAuditorService);
    const json = vi.spyOn(service, 'exportarJson').mockReturnValue('reporte.json');
    const csv = vi.spyOn(service, 'exportarCsv').mockReturnValue('reporte.csv');
    const xml = vi.spyOn(service, 'exportarXml').mockReturnValue('reporte.xml');
    comp.desde.set('2026-12-05');
    comp.hasta.set('2026-12-07');
    comp.cambiarVista('bonita');
    comp.seleccionarExportacion('bonita-usuarios');
    comp.exportarJson(); comp.exportarCsv(); comp.exportarXml();
    for (const exporter of [json, csv, xml]) {
      expect(exporter).toHaveBeenCalledExactlyOnceWith(datos, 'bonita', 'bonita-usuarios');
    }
    expect(comp.indicadores()?.desde).toBe('2026-12-01');
    expect(comp.indicadores()?.hasta).toBe('2026-12-11');
  });

  it('deshabilita las exportaciones durante la carga y usa los datos del nuevo período al terminar', () => {
    const { fixture, comp } = cargarTablero();
    const service = TestBed.inject(ExportacionAuditorService);
    const json = vi.spyOn(service, 'exportarJson').mockReturnValue('reporte.json');
    const csv = vi.spyOn(service, 'exportarCsv').mockReturnValue('reporte.csv');
    const xml = vi.spyOn(service, 'exportarXml').mockReturnValue('reporte.xml');
    comp.desde.set('2026-11-01');
    comp.hasta.set('2026-11-30');
    comp.cargarIndicadores();
    fixture.detectChanges();
    expect(comp.exportacionHabilitada()).toBe(false);
    for (const boton of (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.btn-export')) {
      expect(boton.disabled).toBe(true);
    }
    comp.exportarJson(); comp.exportarCsv(); comp.exportarXml();
    for (const exporter of [json, csv, xml]) expect(exporter).not.toHaveBeenCalled();
    const nuevo = { ...MOCK_INDICADORES, desde: '2026-11-01', hasta: '2026-11-30',
      totales: { ...MOCK_INDICADORES.totales, emergencias: 99 } };
    httpMock.expectOne(`${environment.apiUrl}/auditor/indicadores?desde=2026-11-01&hasta=2026-11-30`).flush(nuevo);
    comp.exportarJson(); comp.exportarCsv(); comp.exportarXml();
    for (const exporter of [json, csv, xml]) {
      expect(exporter).toHaveBeenCalledExactlyOnceWith(nuevo, 'operacion', 'vista');
    }
  });

  it('imprime solo la selección y el período aplicados, aunque haya fechas editadas sin aplicar', async () => {
    const { comp, datos } = cargarTablero();
    const pdf = vi.spyOn(TestBed.inject(ReportePdfAuditorService), 'imprimir').mockResolvedValue();
    comp.desde.set('2026-12-05');
    comp.hasta.set('2026-12-07');
    comp.seleccionarExportacion('gravedad');
    await comp.imprimirReporte();
    expect(pdf).toHaveBeenCalledExactlyOnceWith(datos, 'operacion', 'gravedad');
    expect(comp.preparandoPdf()).toBe(false);
  });

  it('evita imprimir mientras se carga otro período y muestra un error si falla la preparación', async () => {
    const { comp } = cargarTablero();
    const pdf = vi.spyOn(TestBed.inject(ReportePdfAuditorService), 'imprimir').mockRejectedValue(new Error('No se pudo abrir la impresión.'));
    comp.cargando.set(true);
    await comp.imprimirReporte();
    expect(pdf).not.toHaveBeenCalled();
    comp.cargando.set(false);
    await comp.imprimirReporte();
    expect(comp.error()).toBe('No se pudo abrir la impresión.');
    expect(comp.preparandoPdf()).toBe(false);
  });
});
