import { Injectable } from '@angular/core';
import { IndicadoresDto } from '../models/indicadores.model';
import { ESTADOS_LOTES_CONJUNTOS, etiquetaEstadoCaso } from '../shared/ofertas-conjuntas-indicador';
import { ETIQUETAS_VISTAS, IndicadorExportable, OPCIONES_EXPORTACION, ReporteAuditor,
  SeleccionExportacion, VistaTablero, prepararReporte } from '../shared/reporte-auditor';

const UTF8_BOM = '\uFEFF';
type CeldaCsv = string | number | boolean | null | undefined;

@Injectable({ providedIn: 'root' })
export class ExportacionAuditorService {
  exportarJson(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    return this.descargar(data, vista, seleccion, 'json', this.generarJson(data, vista, seleccion), 'application/json');
  }

  exportarCsv(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    return this.descargar(data, vista, seleccion, 'csv', UTF8_BOM + this.generarCsv(data, vista, seleccion), 'text/csv');
  }

  exportarXml(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    return this.descargar(data, vista, seleccion, 'xml', this.generarXml(data, vista, seleccion), 'application/xml');
  }

  private descargar(data: IndicadoresDto, vista: VistaTablero, seleccion: SeleccionExportacion,
                    extension: string, contenido: string, mimeType: string): string {
    const prefijo = `indicadores-auditoria-${vista}${seleccion === 'vista' ? '' : '-' + seleccion}`;
    const nombre = this.construirNombreArchivo(prefijo, extension, data);
    this.descargarArchivo(contenido, nombre, `${mimeType};charset=utf-8`);
    return nombre;
  }

  construirNombreArchivo(prefijo: string, extension: string, data: IndicadoresDto): string {
    const periodo = data.desde || data.hasta ? `${data.desde || 'inicio'}_a_${data.hasta || 'hoy'}` : 'historico';
    return `${prefijo}_${periodo}.${extension}`;
  }

  generarJson(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    return JSON.stringify(prepararReporte(data, vista, seleccion), null, 2);
  }

  generarCsv(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    return seleccion === 'vista' ? this.generarCsvCompleto(data, vista) : this.generarCsvTabla(seleccion, data, vista);
  }

  generarCsvCompleto(data: IndicadoresDto, vista: VistaTablero = 'todos'): string {
    return this.generarCsvReporte(prepararReporte(data, vista, 'vista'));
  }

  private generarCsvReporte(data: ReporteAuditor): string {
    const filas: (string | number | boolean | null | undefined)[][] = [
      ['Seccion', 'Fuente', 'Item', 'Metrica', 'Valor', 'Detalle'],
    ];

    const add = (
      seccion: string,
      fuente: string,
      item: string,
      metrica: string,
      valor: string | number | boolean | null | undefined,
      detalle = '',
    ) => {
      filas.push([seccion, fuente, item, metrica, valor ?? '', detalle]);
    };

    // Metadatos
    add('Metadatos', data.fuente, 'Reporte', 'Generado en', data.generadoEn);
    add('Metadatos', data.fuente, 'Periodo', 'Desde', data.desde ?? 'Inicio');
    add('Metadatos', data.fuente, 'Periodo', 'Hasta', data.hasta ?? 'Hoy');

    add('Metadatos', data.fuente, 'Reporte', 'Vista', ETIQUETAS_VISTAS[data.vista]);
    add('Metadatos', data.fuente, 'Reporte', 'Indicadores', data.seleccion === 'vista' ? 'Todos los indicadores de la vista' : OPCIONES_EXPORTACION.find((op) => op.id === data.seleccion)!.etiqueta);
    add('Metadatos', data.fuente, 'Periodo', 'Criterio', data.criterioPeriodo);

    // Totales
    const t = data.totales;
    if (t) {
      add('Totales', t.fuente, 'General', 'Emergencias', t.emergencias);
      add('Totales', t.fuente, 'General', 'Convocatorias publicadas', t.convocatoriasPublicadas);
      add('Totales', t.fuente, 'General', 'Ofertas recibidas', t.ofertasRecibidas);
      add('Totales', t.fuente, 'General', 'Ofertas adjudicadas', t.ofertasAdjudicadas);
      add('Totales', t.fuente, 'General', 'Proyectos en curso', t.proyectosEnCurso);
      add('Totales', t.fuente, 'General', 'Proyectos finalizados', t.proyectosFinalizados);
      add('Totales', t.fuente, 'General', 'Suministros movilizados', t.suministrosMovilizados);
    }

    // Proyectos
    const p = data.proyectos;
    if (p) {
      add('Proyectos', p.fuente, 'Estado', 'En curso', p.enCurso);
      add('Proyectos', p.fuente, 'Estado', 'Finalizados', p.finalizados);
      add('Proyectos', p.fuente, 'Estado', 'Sin proyecto', p.sinProyecto);
      add('Proyectos', p.fuente, 'Indicador', 'Porcentaje finalizados (%)', p.porcentajeFinalizados);
      add('Proyectos', p.fuente, 'Indicador', 'Duracion promedio finalizados (horas)', p.duracionPromedioFinalizadosHoras ?? '');
    }

    // Consorcios locales y estado del caso de Bonita por emergencia.
    const conjuntas = data.ofertasConjuntasPorEmergencia;
    if (conjuntas) {
      add('Conjuntas por emergencia', conjuntas.fuente, 'Bonita', 'Disponible', conjuntas.bonitaDisponible, conjuntas.mensaje ?? '');
      for (const fila of conjuntas.emergencias) {
        const item = `#${fila.emergenciaId} ${fila.tipoDesastre ?? ''} · ${fila.zonaAfectada ?? ''}`;
        const detalle = `caso=${fila.caseId ?? ''}; estadoBonita=${etiquetaEstadoCaso(fila.estadoBonita)}`;
        add('Conjuntas por emergencia', conjuntas.fuente, item, 'Ofertas conjuntas', fila.ofertasConjuntas, detalle);
        add('Conjuntas por emergencia', conjuntas.fuente, item, 'Total de lotes ofertados', fila.lotesOfertados, detalle);
        for (const estado of ESTADOS_LOTES_CONJUNTOS) {
          add('Conjuntas por emergencia', conjuntas.fuente, item, `Lotes ofertados: ${estado.etiqueta}`, fila.lotesPorEstado[estado.id] ?? 0, detalle);
        }
      }
    }

    const parciales = data.ofertasParcialesPorEmergencia;
    if (parciales) {
      add('Parciales por emergencia', parciales.fuente, 'Bonita', 'Disponible', parciales.bonitaDisponible, parciales.mensaje ?? '');
      for (const fila of parciales.emergencias) {
        const item = `#${fila.emergenciaId} ${fila.tipoDesastre ?? ''} · ${fila.zonaAfectada ?? ''}`;
        const detalle = `caso=${fila.caseId ?? ''}; estadoBonita=${etiquetaEstadoCaso(fila.estadoBonita)}`;
        add('Parciales por emergencia', parciales.fuente, item, 'Ofertas parciales', fila.ofertasParciales, detalle);
        for (const estado of ESTADOS_LOTES_CONJUNTOS) {
          add('Parciales por emergencia', parciales.fuente, item, `Ofertas parciales: ${estado.etiqueta}`, fila.lotesPorEstado[estado.id] ?? 0, detalle);
        }
      }
    }

    const linea = data.lineaTiempoEmergencias;
    if (linea) {
      add('Linea de tiempo', linea.fuente, 'Bonita', 'Disponible', linea.bonitaDisponible, linea.mensaje ?? '');
      for (const fila of linea.emergencias) {
        for (const [nombre, hito] of [['Inicio', fila.inicio], ['Hasta primera oferta', fila.primeraOferta],
          ['Hasta primera adjudicacion', fila.primeraAdjudicacion]] as const) {
          add('Linea de tiempo', hito.fuente, `#${fila.emergenciaId} ${fila.tipoDesastre ?? ''}`, nombre,
            hito.transcurrido, `unidad=${fila.unidadTiempo}; fecha=${hito.fechaHora ?? hito.fecha ?? ''}; estado=${hito.estado}; caso=${fila.caseId ?? ''}; ${fila.observacion ?? ''}`);
        }
        for (const oferta of fila.ofertasRecibidas ?? []) {
          const hito = oferta.recepcion;
          add('Linea de tiempo', hito.fuente, `#${fila.emergenciaId} · Oferta #${oferta.ofertaId}`, 'Recepcion de oferta',
            hito.transcurrido, `unidad=${fila.unidadTiempo}; fecha=${hito.fechaHora ?? hito.fecha ?? ''}; estado=${hito.estado}; convocatoria=${oferta.convocatoriaId}; conjunta=${oferta.ofertaConjuntaId ?? ''}; organizacion=${oferta.organizacion ?? ''}; recurso=${oferta.recurso ?? ''}; cantidad=${oferta.cantidad ?? ''}; estadoOferta=${oferta.estadoOferta}`);
        }
      }
    }

    // Distribuciones
    for (const item of data.suministrosPorTipo ?? []) {
      add('Suministros por Tipo', data.fuentesPorSeccion?.['suministrosPorTipo'] ?? 'DSSD_DB', item.etiqueta, 'Unidades movilizadas', item.cantidad);
    }
    for (const item of data.emergenciasPorEtapa ?? []) {
      add('Emergencias por Etapa', data.fuentesPorSeccion?.['emergenciasPorEtapa'] ?? 'DSSD_DB', item.etiqueta, 'Emergencias', item.cantidad);
    }
    for (const item of data.emergenciasPorGravedad ?? []) {
      add('Emergencias por Gravedad', data.fuentesPorSeccion?.['emergenciasPorGravedad'] ?? 'DSSD_DB', item.etiqueta, 'Emergencias', item.cantidad);
    }
    for (const item of data.ofertasPorEstado ?? []) {
      add('Ofertas por Estado', data.fuentesPorSeccion?.['ofertasPorEstado'] ?? 'DSSD_DB', item.etiqueta, 'Ofertas', item.cantidad);
    }

    // Cobertura de necesidades
    const cob = data.coberturaNecesidades;
    if (cob) {
      add('Cobertura Necesidades', cob.fuente, 'Global', 'Unidades requeridas', cob.unidadesRequeridas);
      add('Cobertura Necesidades', cob.fuente, 'Global', 'Unidades ofertadas', cob.unidadesOfertadas, `${cob.porcentajeCoberturaOfertada}%`);
      add('Cobertura Necesidades', cob.fuente, 'Global', 'Unidades validadas', cob.unidadesValidadas);
      add('Cobertura Necesidades', cob.fuente, 'Global', 'Unidades adjudicadas', cob.unidadesAdjudicadas, `${cob.porcentajeCoberturaAdjudicada}%`);
      add('Cobertura Necesidades', cob.fuente, 'Convocatorias', 'Con reapertura', cob.convocatoriasConReapertura);
      add('Cobertura Necesidades', cob.fuente, 'Convocatorias', 'Con cobertura parcial', cob.convocatoriasConCoberturaParcial);
      for (const rec of cob.porTipoRecurso) {
        add(
          'Cobertura por Recurso',
          rec.fuente,
          rec.recurso,
          'Cobertura adjudicada (%)',
          rec.porcentajeCoberturaAdjudicada,
          `req=${rec.unidadesRequeridas}; ofe=${rec.unidadesOfertadas}; adj=${rec.unidadesAdjudicadas}`,
        );
      }
    }

    // Ranking ONGs
    const ranking = data.rankingOngs;
    if (ranking) {
      add('Ranking ONGs', ranking.fuente, 'Resumen', 'Organizaciones participantes', ranking.totalOrganizacionesParticipantes);
      for (const ong of ranking.organizaciones) {
        add(
          'Ranking ONGs',
          ong.fuente,
          ong.organizacionNombre,
          'Unidades movilizadas',
          ong.unidadesMovilizadas,
          `presentadas=${ong.ofertasPresentadas}; adjudicadas=${ong.ofertasAdjudicadas}; consorcio=${ong.participacionesEnConsorcio}`,
        );
      }
    }

    // Bonita: Estados de casos
    const ec = data.estadosCasosBonita;
    if (ec) {
      if (ec.disponible) {
        add('Bonita - Estados Casos', ec.fuente, 'Resumen', 'Versiones desplegadas', ec.versionesProcesoDesplegadas);
        add('Bonita - Estados Casos', ec.fuente, 'Resumen', 'Casos activos', ec.casosActivos);
        add('Bonita - Estados Casos', ec.fuente, 'Resumen', 'Casos finalizados', ec.casosFinalizados);
        add('Bonita - Estados Casos', ec.fuente, 'Resumen', 'Tareas fallidas', ec.tareasFallidas);
        add('Bonita - Estados Casos', ec.fuente, 'Resumen', 'Tasa finalizacion (%)', ec.tasaFinalizacionPorcentaje);
        for (const proc of ec.procesos) {
          add('Bonita - Procesos', proc.fuente, `${proc.nombre} v${proc.version}`, 'Estado activacion', proc.estadoActivacion, `id=${proc.id}`);
        }
      } else {
        add('Bonita - Estados Casos', ec.fuente, 'Estado', 'Disponible', false, ec.mensaje ?? '');
      }
    }

    // Bonita: Actividad de usuarios
    const au = data.actividadUsuariosBonita;
    if (au) {
      if (au.disponible) {
        add('Bonita - Actividad Usuarios', au.fuente, 'Resumen', 'Total tareas completadas', au.totalTareasCompletadas);
        add('Bonita - Actividad Usuarios', au.fuente, 'Resumen', 'Actores activos', au.usuarios.length);
        for (const u of au.usuarios) {
          add('Bonita - Actividad Usuarios', u.fuente, u.usuario, 'Tareas completadas', u.tareasCompletadas, `promedio=${u.promedioHoras}h`);
        }
      } else {
        add('Bonita - Actividad Usuarios', au.fuente, 'Estado', 'Disponible', false, au.mensaje ?? '');
      }
    }

    return this.serializarCsv(filas);
  }

  generarCsvTabla(tabla: IndicadorExportable, original: IndicadoresDto, vista: VistaTablero = 'todos'): string {
    const data = prepararReporte(original, vista, tabla);
    switch (tabla) {
      case 'linea-tiempo-emergencias': {
        const datos = data.lineaTiempoEmergencias;
        return this.serializarTablaCsv(data, [
          ['Emergencia ID', 'Tipo de desastre', 'Zona afectada', 'Caso Bonita', 'Unidad de tiempo',
            'Inicio', 'Fuente del inicio', 'Oferta ID', 'Convocatoria ID', 'Modalidad', 'Oferta conjunta ID',
            'Organizacion', 'Recurso', 'Cantidad', 'Estado oferta', 'Recepcion', 'Estado recepcion', 'Desde inicio hasta recepcion',
            'Primera adjudicacion', 'Estado adjudicacion', 'Hasta primera adjudicacion', 'Observacion', 'Fuente', 'Bonita disponible'],
          ...(datos?.emergencias ?? []).flatMap((fila) => {
            const ofertas = fila.ofertasRecibidas?.length ? fila.ofertasRecibidas : [null];
            return ofertas.map((oferta) => {
              const recepcion = oferta?.recepcion ?? fila.primeraOferta;
              return [fila.emergenciaId, fila.tipoDesastre, fila.zonaAfectada, fila.caseId, fila.unidadTiempo,
                fila.inicio.fechaHora ?? fila.inicio.fecha, fila.inicio.fuente,
                oferta?.ofertaId, oferta?.convocatoriaId, oferta ? (oferta.ofertaConjuntaId === null ? 'PARCIAL' : 'CONJUNTA') : '',
                oferta?.ofertaConjuntaId, oferta?.organizacion, oferta?.recurso, oferta?.cantidad, oferta?.estadoOferta,
                recepcion.fechaHora ?? recepcion.fecha, recepcion.estado, recepcion.transcurrido,
                fila.primeraAdjudicacion.fechaHora ?? fila.primeraAdjudicacion.fecha, fila.primeraAdjudicacion.estado,
                fila.primeraAdjudicacion.transcurrido, fila.observacion, datos?.fuente, datos?.bonitaDisponible];
            });
          }),
        ]);
      }
      case 'parciales-emergencias': {
        const datos = data.ofertasParcialesPorEmergencia;
        return this.serializarTablaCsv(data, [
          ['Emergencia ID', 'Tipo de desastre', 'Zona afectada', 'Caso Bonita', 'Estado en Bonita',
            'Ofertas parciales', ...ESTADOS_LOTES_CONJUNTOS.map((e) => `Ofertas parciales: ${e.etiqueta}`),
            'Fuente', 'Bonita disponible', 'Mensaje'],
          ...(datos?.emergencias ?? []).map((fila) => [
            fila.emergenciaId, fila.tipoDesastre, fila.zonaAfectada, fila.caseId,
            etiquetaEstadoCaso(fila.estadoBonita), fila.ofertasParciales,
            ...ESTADOS_LOTES_CONJUNTOS.map((e) => fila.lotesPorEstado[e.id] ?? 0),
            datos?.fuente, datos?.bonitaDisponible, datos?.mensaje,
          ]),
        ]);
      }
      case 'conjuntas-emergencias': {
        const datos = data.ofertasConjuntasPorEmergencia;
        return this.serializarTablaCsv(data, [
          ['Emergencia ID', 'Tipo de desastre', 'Zona afectada', 'Caso Bonita', 'Estado en Bonita',
            'Ofertas conjuntas', 'Total de lotes ofertados',
            ...ESTADOS_LOTES_CONJUNTOS.map((e) => `Lotes ofertados: ${e.etiqueta}`), 'Fuente', 'Bonita disponible', 'Mensaje'],
          ...(datos?.emergencias ?? []).map((fila) => [
            fila.emergenciaId, fila.tipoDesastre, fila.zonaAfectada, fila.caseId,
            etiquetaEstadoCaso(fila.estadoBonita), fila.ofertasConjuntas,
            fila.lotesOfertados, ...ESTADOS_LOTES_CONJUNTOS.map((e) => fila.lotesPorEstado[e.id] ?? 0),
            datos?.fuente, datos?.bonitaDisponible, datos?.mensaje,
          ]),
        ]);
      }
      default: return this.generarCsvReporte(data);
    }
  }

  generarXml(data: IndicadoresDto, vista: VistaTablero = 'todos', seleccion: SeleccionExportacion = 'vista'): string {
    const cuerpo = this.objetoAXml('indicadoresAuditoria', prepararReporte(data, vista, seleccion), 0);
    return `<?xml version="1.0" encoding="UTF-8"?>\n${cuerpo}`;
  }

  private serializarTablaCsv(data: ReporteAuditor, filas: CeldaCsv[][]): string {
    const [encabezado, ...registros] = filas;
    const contexto: CeldaCsv[] = [data.desde ?? 'Inicio', data.hasta ?? 'Hoy', ETIQUETAS_VISTAS[data.vista],
      OPCIONES_EXPORTACION.find((op) => op.id === data.seleccion)!.etiqueta, data.criterioPeriodo];
    return this.serializarCsv([
      [...encabezado, 'Desde aplicado', 'Hasta aplicado', 'Vista aplicada', 'Indicador exportado', 'Criterio del período'],
      ...registros.map((registro) => [...registro, ...contexto]),
    ]);
  }

  private serializarCsv(filas: (string | number | boolean | null | undefined)[][]): string {
    return filas.map((fila) => fila.map((celda) => this.escaparCsv(celda)).join(',')).join('\r\n');
  }

  private escaparCsv(valor: string | number | boolean | null | undefined): string {
    if (valor === null || valor === undefined) {
      return '';
    }
    const texto = String(valor);
    if (/[",\r\n]/.test(texto)) {
      return `"${texto.replace(/"/g, '""')}"`;
    }
    return texto;
  }

  private objetoAXml(etiqueta: string, valor: unknown, nivel: number): string {
    const tag = this.sanitizarTagXml(etiqueta);
    const indent = '  '.repeat(nivel);

    if (valor === null || valor === undefined) {
      return `${indent}<${tag}/>`;
    }

    if (Array.isArray(valor)) {
      if (valor.length === 0) {
        return `${indent}<${tag}/>`;
      }
      const hijos = valor.map((item) => this.objetoAXml('item', item, nivel + 1)).join('\n');
      return `${indent}<${tag}>\n${hijos}\n${indent}</${tag}>`;
    }

    if (typeof valor === 'object') {
      const entradas = Object.entries(valor as Record<string, unknown>);
      if (entradas.length === 0) {
        return `${indent}<${tag}/>`;
      }
      const hijos = entradas.map(([k, v]) => this.objetoAXml(k, v, nivel + 1)).join('\n');
      return `${indent}<${tag}>\n${hijos}\n${indent}</${tag}>`;
    }

    return `${indent}<${tag}>${this.escaparXml(String(valor))}</${tag}>`;
  }

  private sanitizarTagXml(nombre: string): string {
    const limpio = nombre.replace(/[^A-Za-z0-9_.-]/g, '_');
    return /^[A-Za-z_]/.test(limpio) ? limpio : `n_${limpio}`;
  }

  private escaparXml(texto: string): string {
    return texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private descargarArchivo(contenido: string, nombreArchivo: string, mimeType: string): void {
    const blob = new Blob([contenido], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombreArchivo;
    enlace.style.display = 'none';
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
  }
}
