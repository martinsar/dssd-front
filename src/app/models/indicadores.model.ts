// [Entrega final] Indicadores del auditor
import { EtapaEmergencia } from './emergencia.model';

export interface CantidadPorEtiqueta {
  etiqueta: string;
  cantidad: number;
}

export interface TotalesIndicadores {
  emergencias: number;
  convocatoriasPublicadas: number;
  ofertasRecibidas: number;
  ofertasAdjudicadas: number;
  proyectosEnCurso: number;
  proyectosFinalizados: number;
  suministrosMovilizados: number;
}

export interface OfertasConjuntasIndicadores {
  ofertasAdjudicadas: number;
  adjudicadasEnConjunta: number;
  porcentajeOfertas: number;
  unidadesAdjudicadas: number;
  unidadesEnConjunta: number;
  porcentajeUnidades: number;
}

export interface TiempoEtapa {
  etapa: string;
  promedioHoras: number;
  casos: number;
}

export interface TiemposPorEtapa {
  disponible: boolean;
  fuente: string;
  etapas: TiempoEtapa[];
}

export interface Indicadores {
  generadoEn: string;
  desde: string | null;
  hasta: string | null;
  totales: TotalesIndicadores;
  suministrosPorTipo: CantidadPorEtiqueta[];
  emergenciasPorEtapa: CantidadPorEtiqueta[];
  emergenciasPorGravedad: CantidadPorEtiqueta[];
  ofertasPorEstado: CantidadPorEtiqueta[];
  ofertasConjuntas: OfertasConjuntasIndicadores;
  tiemposPorEtapa: TiemposPorEtapa;
}

export interface AuditoriaEmergencia {
  id: number;
  tipoDesastre: string;
  nivelGravedad: string;
  zonaAfectada: string;
  fechaCreacion: string;
  etapa: EtapaEmergencia;
  fechaCierreConvocatoria: string | null;
  ofertas: number;
  ofertasAdjudicadas: number;
  unidadesMovilizadas: number;
  ofertasEnConjunta: number;
  proyectoEstado: string | null;
}

// DTOs detallados del Tablero Auditor y Métricas Bonita BPM
export interface TotalesDto {
  fuente: string;
  emergencias: number;
  convocatoriasPublicadas: number;
  ofertasRecibidas: number;
  ofertasAdjudicadas: number;
  proyectosEnCurso: number;
  proyectosFinalizados: number;
  suministrosMovilizados: number;
}

export interface ProyectosIndicadorDto {
  fuente: string;
  enCurso: number;
  finalizados: number;
  sinProyecto: number;
  porcentajeFinalizados: number;
  duracionPromedioFinalizadosHoras: number | null;
}

export interface CantidadPorEtiquetaDto {
  etiqueta: string;
  cantidad: number;
}

export interface OfertasConjuntasIndicadorDto {
  fuente: string;
  ofertasAdjudicadas: number;
  adjudicadasEnConjunta: number;
  porcentajeOfertas: number;
  unidadesAdjudicadas: number;
  unidadesEnConjunta: number;
  porcentajeUnidades: number;
  emergenciasConAdjudicacion: number;
  emergenciasConConsorcio: number;
  porcentajeEmergenciasConConsorcio: number;
}

export interface CoberturaRecursoDto {
  recurso: string;
  unidadesRequeridas: number;
  unidadesOfertadas: number;
  unidadesAdjudicadas: number;
  porcentajeCoberturaAdjudicada: number;
  fuente: string;
}

export interface CoberturaNecesidadesDto {
  fuente: string;
  unidadesRequeridas: number;
  unidadesOfertadas: number;
  unidadesValidadas: number;
  unidadesAdjudicadas: number;
  porcentajeCoberturaOfertada: number;
  porcentajeCoberturaAdjudicada: number;
  convocatoriasConReapertura: number;
  convocatoriasConCoberturaParcial: number;
  porTipoRecurso: CoberturaRecursoDto[];
}

export interface RankingOngItemDto {
  organizacionId: number | null;
  organizacionNombre: string;
  ofertasPresentadas: number;
  ofertasAdjudicadas: number;
  unidadesMovilizadas: number;
  participacionesEnConsorcio: number;
  fuente: string;
}

export interface RankingOngsDto {
  fuente: string;
  totalOrganizacionesParticipantes: number;
  organizaciones: RankingOngItemDto[];
}

export interface TiempoEtapaDto {
  etapa: string;
  promedioHoras: number;
  minHoras: number;
  maxHoras: number;
  casos: number;
  fuente: string;
}

export interface TiemposEtapasDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  casosAnalizados: number;
  casosFinalizadosEnBonita: number;
  promedioResolucionTotalHoras: number | null;
  etapas: TiempoEtapaDto[];
}

export interface TareaPendienteEtapaDto {
  etapa: string;
  cantidadPendientes: number;
  esperaPromedioHoras: number;
  esperaMaximaHoras: number;
  fuente: string;
}

export interface CuellosDeBotellaBonitaDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  casosActivosEnBonita: number;
  totalTareasPendientes: number;
  pendientesPorEtapa: TareaPendienteEtapaDto[];
}

export interface TiempoGrupoDto {
  etiqueta: string;
  promedioHoras: number;
  minHoras: number;
  maxHoras: number;
  casos: number;
  fuente: string;
}

export interface TiemposResolucionCruzadosDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  porGravedad: TiempoGrupoDto[];
  porTipoDesastre: TiempoGrupoDto[];
}

export interface ActividadUsuarioDto {
  usuario: string;
  tareasCompletadas: number;
  promedioHoras: number;
  fuente: string;
}

export interface ActividadUsuariosBonitaDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  totalTareasCompletadas: number;
  usuarios: ActividadUsuarioDto[];
}

export interface ProcesoBonitaResumenDto {
  id: string;
  nombre: string;
  version: string;
  estadoActivacion: string;
  fuente: string;
}

export interface EstadosCasosBonitaDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  versionesProcesoDesplegadas: number;
  casosActivos: number;
  casosFinalizados: number;
  tareasFallidas: number;
  tasaFinalizacionPorcentaje: number;
  procesos: ProcesoBonitaResumenDto[];
}

export interface EsperaEjecucionEtapaDto {
  etapa: string;
  esperaPromedioHoras: number;
  ejecucionPromedioHoras: number;
  porcentajeEspera: number;
  casos: number;
  fuente: string;
}

export interface TiemposEsperaEjecucionBonitaDto {
  disponible: boolean;
  fuente: string;
  mensaje: string | null;
  esperaPromedioGlobalHoras: number | null;
  ejecucionPromedioGlobalHoras: number | null;
  porcentajeEsperaGlobal: number | null;
  etapas: EsperaEjecucionEtapaDto[];
}

export interface IndicadoresDto {
  fuente: string;
  fuentesPorSeccion: Record<string, string>;
  generadoEn: string;
  desde: string | null;
  hasta: string | null;
  totales: TotalesDto;
  proyectos: ProyectosIndicadorDto;
  suministrosPorTipo: CantidadPorEtiquetaDto[];
  emergenciasPorEtapa: CantidadPorEtiquetaDto[];
  emergenciasPorGravedad: CantidadPorEtiquetaDto[];
  ofertasPorEstado: CantidadPorEtiquetaDto[];
  ofertasConjuntas: OfertasConjuntasIndicadorDto;
  coberturaNecesidades: CoberturaNecesidadesDto;
  rankingOngs: RankingOngsDto;
  tiemposPorEtapa: TiemposEtapasDto;
  cuellosDeBotellaBonita: CuellosDeBotellaBonitaDto;
  tiemposResolucionCruzados: TiemposResolucionCruzadosDto;
  actividadUsuariosBonita: ActividadUsuariosBonitaDto;
  estadosCasosBonita: EstadosCasosBonitaDto;
  tiemposEsperaVsEjecucionBonita: TiemposEsperaEjecucionBonitaDto;
  ofertasConjuntasPorEmergencia: OfertasConjuntasEmergenciasDto;
  ofertasParcialesPorEmergencia: OfertasParcialesEmergenciasDto;
  lineaTiempoEmergencias: LineasTiempoEmergenciasDto;
}

export interface HitoLineaTiempoDto {
  fecha: string | null;
  fechaHora: string | null;
  transcurrido: number | null;
  estado: string;
  fuente: string;
}

export interface LineaTiempoEmergenciaDto {
  emergenciaId: number;
  tipoDesastre: string | null;
  zonaAfectada: string | null;
  caseId: number | null;
  estadoBonita: string;
  unidadTiempo: 'HORAS' | 'DIAS_CALENDARIO';
  inicio: HitoLineaTiempoDto;
  primeraOferta: HitoLineaTiempoDto;
  primeraAdjudicacion: HitoLineaTiempoDto;
  observacion: string | null;
  ofertasRecibidas: OfertaLineaTiempoDto[];
}

export interface OfertaLineaTiempoDto {
  ofertaId: number;
  convocatoriaId: number;
  ofertaConjuntaId: number | null;
  organizacion: string | null;
  recurso: string | null;
  cantidad: number | null;
  estadoOferta: string;
  recepcion: HitoLineaTiempoDto;
}

export interface LineasTiempoEmergenciasDto {
  fuente: string;
  bonitaDisponible: boolean;
  mensaje: string | null;
  emergencias: LineaTiempoEmergenciaDto[];
}

export interface OfertasEmergenciaDto {
  emergenciaId: number;
  tipoDesastre: string | null;
  zonaAfectada: string | null;
  caseId: number | null;
  estadoBonita: string;
  lotesOfertados: number;
  lotesPorEstado: Record<string, number>;
}

export interface OfertasConjuntasEmergenciaDto extends OfertasEmergenciaDto {
  ofertasConjuntas: number;
  ofertasConjuntasSinLotes: number;
}

export interface OfertasParcialesEmergenciaDto extends OfertasEmergenciaDto {
  ofertasParciales: number;
}

export interface OfertasParcialesEmergenciasDto {
  fuente: string;
  bonitaDisponible: boolean;
  mensaje: string | null;
  emergencias: OfertasParcialesEmergenciaDto[];
}

export interface OfertasConjuntasEmergenciasDto {
  fuente: string;
  bonitaDisponible: boolean;
  mensaje: string | null;
  emergencias: OfertasConjuntasEmergenciaDto[];
}
