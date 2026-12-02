import { IndicadoresDto, OfertasConjuntasEmergenciaDto, OfertasConjuntasEmergenciasDto } from '../models/indicadores.model';

export type VistaTablero = 'todos' | 'operacion' | 'bonita';

export const ETIQUETAS_VISTAS: Record<VistaTablero, string> = {
  todos: 'Vista completa', operacion: 'Operación (DSSD)', bonita: 'Procesos (Bonita)',
};

export const OPCIONES_EXPORTACION = [
  { id: 'totales', campo: 'totales', etiqueta: 'Resumen de actividad', vista: 'operacion' },
  { id: 'proyectos', campo: 'proyectos', etiqueta: 'Estado de Proyectos', vista: 'operacion' },
  { id: 'gravedad', campo: 'emergenciasPorGravedad', etiqueta: 'Emergencias por Gravedad', vista: 'operacion' },
  { id: 'etapas', campo: 'emergenciasPorEtapa', etiqueta: 'Emergencias por Etapa', vista: 'operacion' },
  { id: 'ofertas-estado', campo: 'ofertasPorEstado', etiqueta: 'Ofertas por Estado', vista: 'operacion' },
  { id: 'suministros', campo: 'suministrosPorTipo', etiqueta: 'Suministros Movilizados por Tipo', vista: 'operacion' },
  { id: 'cobertura', campo: 'coberturaNecesidades', etiqueta: 'Cobertura de Necesidades', vista: 'operacion' },
  { id: 'ranking-ongs', campo: 'rankingOngs', etiqueta: 'Ranking de Organizaciones (ONGs)', vista: 'operacion' },
  { id: 'parciales-emergencias', campo: 'ofertasParcialesPorEmergencia', etiqueta: 'Ofertas parciales por emergencia y estado', vista: 'bonita' },
  { id: 'conjuntas-emergencias', campo: 'ofertasConjuntasPorEmergencia', etiqueta: 'Ofertas conjuntas por emergencia y estado', vista: 'bonita' },
  { id: 'linea-tiempo-emergencias', campo: 'lineaTiempoEmergencias', etiqueta: 'Tiempo hasta la primera oferta y la adjudicación', vista: 'bonita' },
  { id: 'bonita-estados', campo: 'estadosCasosBonita', etiqueta: 'Salud del Proceso y Casos', vista: 'bonita' },
  { id: 'bonita-usuarios', campo: 'actividadUsuariosBonita', etiqueta: 'Actividad por Usuario / Actor', vista: 'bonita' },
] as const satisfies readonly { id: string; campo: keyof IndicadoresDto; etiqueta: string; vista: Exclude<VistaTablero, 'todos'> }[];

export type IndicadorExportable = typeof OPCIONES_EXPORTACION[number]['id'];
export type SeleccionExportacion = 'vista' | IndicadorExportable;
type CampoExportable = typeof OPCIONES_EXPORTACION[number]['campo'];
type SeccionesExportables = Omit<{ [K in CampoExportable]?: IndicadoresDto[K] | null }, 'ofertasConjuntasPorEmergencia'> & {
  ofertasConjuntasPorEmergencia?: (Omit<OfertasConjuntasEmergenciasDto, 'emergencias'> & {
    emergencias: Omit<OfertasConjuntasEmergenciaDto, 'ofertasConjuntasSinLotes'>[];
  }) | null;
};

export type ReporteAuditor = Pick<IndicadoresDto, 'fuente' | 'fuentesPorSeccion' | 'generadoEn' | 'desde' | 'hasta'>
  & SeccionesExportables & { vista: VistaTablero; seleccion: SeleccionExportacion; criterioPeriodo: string };

export function opcionesDeExportacion(vista: VistaTablero) {
  return OPCIONES_EXPORTACION.filter((opcion) => vista === 'todos' || opcion.vista === vista);
}

/** Usa la respuesta del período aplicado, nunca las fechas del formulario aún sin aplicar. */
export function prepararReporte(data: IndicadoresDto, vista: VistaTablero, seleccion: SeleccionExportacion): ReporteAuditor {
  const disponibles = opcionesDeExportacion(vista);
  if (seleccion !== 'vista' && !disponibles.some((opcion) => opcion.id === seleccion)) {
    throw new Error('El indicador seleccionado no pertenece a la vista aplicada.');
  }
  const opciones = disponibles.filter((opcion) => seleccion === 'vista' || opcion.id === seleccion);
  const secciones = Object.fromEntries(opciones.map(({ campo }) => {
    const bloque = data[campo];
    switch (campo) {
      case 'ofertasConjuntasPorEmergencia': {
        const datos = data.ofertasConjuntasPorEmergencia;
        return [campo, datos ? { ...datos, emergencias: (datos.bonitaDisponible ? datos.emergencias : [])
          .filter((fila) => fila.estadoBonita === 'ACTIVO')
          .map(({ ofertasConjuntasSinLotes, ...fila }) => fila) } : null];
      }
      case 'ofertasParcialesPorEmergencia': {
        const datos = data.ofertasParcialesPorEmergencia;
        return [campo, datos ? { ...datos, emergencias: (datos.bonitaDisponible ? datos.emergencias : [])
          .filter((fila) => fila.estadoBonita === 'ACTIVO') } : null];
      }
      case 'lineaTiempoEmergencias': {
        const datos = data.lineaTiempoEmergencias;
        return [campo, datos ? { ...datos, emergencias: (datos.bonitaDisponible ? datos.emergencias : [])
          .filter((fila) => fila.estadoBonita === 'ACTIVO') } : null];
      }
      default: return [campo, bloque ?? null];
    }
  })) as SeccionesExportables;
  const fuentesPorSeccion = Object.fromEntries(opciones.map(({ campo, vista: grupo }) => {
    const bloque = data[campo];
    const fuente = bloque && !Array.isArray(bloque) && 'fuente' in bloque ? bloque.fuente
      : data.fuentesPorSeccion?.[campo] ?? (grupo === 'operacion' ? 'DSSD_DB' : 'BONITA_API');
    return [campo, fuente];
  }));
  const fuentes = new Set(Object.values(fuentesPorSeccion));
  return {
    fuente: fuentes.size === 1 ? [...fuentes][0] : 'DSSD_DB + BONITA_API',
    fuentesPorSeccion, generadoEn: data.generadoEn, desde: data.desde, hasta: data.hasta,
    vista, seleccion, criterioPeriodo: 'Fecha de registro de la emergencia', ...secciones,
  };
}
