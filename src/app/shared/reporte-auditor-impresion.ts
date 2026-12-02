import { CantidadPorEtiquetaDto, HitoLineaTiempoDto, IndicadoresDto, LineaTiempoEmergenciaDto } from '../models/indicadores.model';
import { etiquetaEtapa, etiquetaEstadoOferta } from './etiquetas';
import { ESTADOS_LOTES_CONJUNTOS } from './ofertas-conjuntas-indicador';
import { ETIQUETAS_VISTAS, IndicadorExportable, ReporteAuditor, SeleccionExportacion, VistaTablero,
  opcionesDeExportacion, prepararReporte } from './reporte-auditor';
import { ESTILOS_REPORTE_AUDITOR } from './reporte-auditor-impresion.estilos';

type Celda = { html: string; numero?: boolean };
const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
const escapar = (valor: unknown) => String(valor ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const formatoNumero = (valor: number | null | undefined) => valor == null || !Number.isFinite(valor) ? '-' : numero.format(valor);
const texto = (valor: unknown): Celda => ({ html: escapar(valor ?? '-') });
const cantidad = (valor: number | null | undefined): Celda => ({ html: formatoNumero(valor), numero: true });
const compuesto = (principal: unknown, detalle: unknown): Celda => ({
  html: `<strong>${escapar(principal ?? '-')}</strong><span class="sub">${escapar(detalle ?? '')}</span>`,
});

function fecha(valor: string | null | undefined): string {
  if (!valor) return 'Sin fecha';
  const partes = /^(\d{4})-(\d{2})-(\d{2})(?:T| )?(\d{2}:\d{2})?/.exec(valor);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}${partes[4] ? ' ' + partes[4] : ''}` : valor;
}

function fuente(valor: string): string {
  return ({ DSSD_DB: 'RescueSync - Base local', BONITA_API: 'Bonita BPM - API REST',
    'DSSD_DB + BONITA_API': 'RescueSync + Bonita BPM', DSSD_DB_DEMO: 'Cronología simulada de demo' } as Record<string, string>)[valor] ?? valor;
}

function horas(valor: number | null): string {
  if (valor === null) return 'Sin datos';
  return valor < 1 ? `${formatoNumero(valor * 60)} min` : `${formatoNumero(valor)} h`;
}

function tabla(encabezados: string[], filas: Celda[][], anchos?: number[]): string {
  if (!filas.length) return '<p class="nota">No hay registros para el período aplicado.</p>';
  return `<table>${anchos ? '<colgroup>' + anchos.map((ancho) => `<col style="width:${ancho}%">`).join('') + '</colgroup>' : ''}
    <thead><tr>${encabezados.map((titulo) => `<th scope="col">${escapar(titulo)}</th>`).join('')}</tr></thead>
    <tbody>${filas.map((fila) => `<tr>${fila.map((celda) => `<td${celda.numero ? ' class="numero"' : ''}>${celda.html}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function metricas(valores: [string, number | string | null | undefined][]): string {
  return `<dl class="metricas">${valores.map(([etiqueta, valor]) => `<div><dt>${escapar(etiqueta)}</dt>
    <dd>${typeof valor === 'number' ? formatoNumero(valor) : escapar(valor ?? 'Sin datos')}</dd></div>`).join('')}</dl>`;
}

function aviso(mensaje: string): string {
  return `<p class="aviso">${escapar(mensaje)}</p>`;
}

function distribucion(items: CantidadPorEtiquetaDto[], nombreValor: string, etiqueta = (valor: string) => valor): string {
  const total = items.reduce((suma, fila) => suma + fila.cantidad, 0);
  const maximo = Math.max(1, ...items.map((fila) => fila.cantidad));
  return tabla(['Clasificación', nombreValor, 'Distribución'], items.map((item) => [
    texto(etiqueta(item.etiqueta)), cantidad(item.cantidad), {
      html: `<span class="barra"><i style="width:${Math.max(0, item.cantidad / maximo * 100)}%"></i></span>
        <span class="participacion">${formatoNumero(total ? item.cantidad / total * 100 : 0)}% del total</span>`,
    },
  ]), [47, 16, 37]);
}

function ofertasPorEmergencia(data: ReporteAuditor, parcial: boolean): string {
  const bloque = parcial ? data.ofertasParcialesPorEmergencia : data.ofertasConjuntasPorEmergencia;
  if (!bloque) return aviso('No se recibieron datos de este indicador.');
  if (!bloque.bonitaDisponible) return aviso('Bonita no disponible. ' + (bloque.mensaje ?? 'No se pueden confirmar los casos activos.'));
  const filas = [...bloque.emergencias].sort((a, b) => a.emergenciaId - b.emergenciaId);
  const totalOfertas = filas.reduce((suma, fila) => suma + ('ofertasParciales' in fila ? fila.ofertasParciales : fila.ofertasConjuntas), 0);
  const totalesEstado = ESTADOS_LOTES_CONJUNTOS.map((estado) => ({ etiqueta: estado.etiqueta,
    cantidad: filas.reduce((suma, fila) => suma + (fila.lotesPorEstado[estado.id] ?? 0), 0) })).filter((e) => e.cantidad > 0);
  const detalle = filas.map((fila) => {
    const cantidades = [compuesto(`#${fila.emergenciaId} - ${fila.tipoDesastre || 'Sin tipo'}`, fila.zonaAfectada),
      texto(fila.caseId ?? '-'), cantidad('ofertasParciales' in fila ? fila.ofertasParciales : fila.ofertasConjuntas)];
    if (!parcial) cantidades.push(cantidad(fila.lotesOfertados));
    for (const estado of ['VALIDADA', 'NO_HABILITADA', 'ADJUDICADA', 'FINALIZADA']) cantidades.push(cantidad(fila.lotesPorEstado[estado] ?? 0));
    return cantidades;
  });
  const encabezados = ['Emergencia / zona', 'Caso Bonita', parcial ? 'Ofertas' : 'Conj.',
    ...(!parcial ? ['Lotes'] : []), 'Validadas', 'No habilitadas', 'Adjudicadas', 'Finalizadas'];
  return metricas([['Emergencias activas', filas.length], [parcial ? 'Ofertas parciales' : 'Ofertas conjuntas', totalOfertas],
    ['Lotes ofertados', filas.reduce((suma, fila) => suma + fila.lotesOfertados, 0)]])
    + '<p class="nota">Se incluyen únicamente emergencias con caso activo en Bonita. Los estados corresponden a los lotes ofertados.</p>'
    + distribucion(totalesEstado, parcial ? 'Ofertas' : 'Lotes')
    + tabla(encabezados, detalle, parcial ? [31, 11, 10, 12, 12, 12, 12] : [28, 10, 9, 9, 11, 11, 11, 11]);
}

function tiempo(fila: LineaTiempoEmergenciaDto, hito: HitoLineaTiempoDto): string {
  if (hito.transcurrido !== null) return fila.unidadTiempo === 'HORAS'
    ? `${formatoNumero(hito.transcurrido * 60)} min` : `${formatoNumero(hito.transcurrido)} días calendario`;
  return ({ PENDIENTE: 'Pendiente', SIN_FECHA: 'Sin fecha registrada', SIN_INICIO: 'Sin fecha de inicio',
    FECHA_INCONSISTENTE: 'Fecha fuera de orden' } as Record<string, string>)[hito.estado] ?? 'Sin duración disponible';
}

function graficoCronologia(fila: LineaTiempoEmergenciaDto): string {
  const ofertas = (fila.ofertasRecibidas ?? []).filter((oferta) => oferta.recepcion.transcurrido !== null);
  const maximo = Math.max(0, fila.primeraAdjudicacion.transcurrido ?? 0, ...ofertas.map((o) => o.recepcion.transcurrido!));
  if (fila.inicio.fecha === null || maximo === 0) return '';
  const x = (valor: number) => 24 + valor / maximo * 612;
  const grupos = new Map<number, number[]>();
  (fila.ofertasRecibidas ?? []).forEach((oferta, i) => {
    const t = oferta.recepcion.transcurrido;
    if (t !== null) grupos.set(t, [...(grupos.get(t) ?? []), i + 1]);
  });
  const nodos = [...grupos].map(([t, indices]) => `<g><title>${escapar('Ofertas ' + indices.join(', ') + ': ' + tiempo(fila, { ...fila.primeraOferta, transcurrido: t }))}</title>
    <line x1="${x(t)}" x2="${x(t)}" y1="28" y2="47" stroke="#a2bec6"/>
    <circle cx="${x(t)}" cy="56" r="9" fill="#137b83"/>
    <text x="${x(t)}" y="59" text-anchor="middle" fill="white" font-size="9">${indices.length > 2 ? 'x' + indices.length : indices.join(',')}</text></g>`).join('');
  const adjudicacion = fila.primeraAdjudicacion.transcurrido;
  return `<svg class="cronologia" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 90" role="img" aria-label="Recepción de ofertas y adjudicación de la emergencia ${fila.emergenciaId}">
    <line x1="24" x2="636" y1="28" y2="28" stroke="#a2bec6" stroke-width="2"/>
    <circle cx="24" cy="28" r="4" fill="#183246"/>
    <text x="24" y="15" font-size="10" fill="#526777">Inicio</text>${nodos}
    ${adjudicacion === null ? '' : `<path d="M${x(adjudicacion)},22 l6,6 l-6,6 l-6,-6 z" fill="#183246"/>
      <text x="${x(adjudicacion)}" y="15" text-anchor="end" font-size="10" fill="#183246">Adjudicación</text>`}
    <text x="24" y="84" font-size="9" fill="#526777">0</text>
    <text x="636" y="84" text-anchor="end" font-size="9" fill="#526777">${escapar(tiempo(fila, { ...fila.primeraOferta, transcurrido: maximo }))}</text>
  </svg>`;
}

function cronologias(data: ReporteAuditor): string {
  const bloque = data.lineaTiempoEmergencias;
  if (!bloque) return aviso('No se recibieron datos de este indicador.');
  if (!bloque.bonitaDisponible) return aviso('Bonita no disponible. ' + (bloque.mensaje ?? 'No se pueden confirmar los casos activos.'));
  const filas = [...bloque.emergencias].sort((a, b) => a.emergenciaId - b.emergenciaId);
  const resumen = metricas([['Emergencias activas', filas.length], ['Ofertas recibidas', filas.reduce((n, f) => n + (f.ofertasRecibidas?.length ?? 0), 0)],
    ['Con adjudicación registrada', filas.filter((f) => f.primeraAdjudicacion.fecha !== null).length]]);
  if (!filas.length) return resumen + '<p class="nota">No hay emergencias activas en el período aplicado.</p>';
  return resumen + '<p class="nota">Cada gráfico numera las ofertas según su tabla. Los hitos coincidentes se agrupan.</p>'
    + filas.map((fila) => `<article class="caso ${(fila.ofertasRecibidas?.length ?? 0) > 8 ? 'extenso' : ''}">
    <header class="cabecera-caso"><h3>#${fila.emergenciaId} - ${escapar(fila.tipoDesastre || 'Sin tipo')}</h3>
      <p class="datos-caso">${escapar(fila.zonaAfectada)} | Caso Bonita ${escapar(fila.caseId)}</p></header>
    <div class="hitos">${[
      ['inicio', 'Inicio', fila.inicio], ['oferta', 'Primera oferta', fila.primeraOferta],
      ['adjudicacion', 'Primera adjudicación', fila.primeraAdjudicacion],
    ].map(([clave, etiqueta, hito]) => {
      const dato = hito as HitoLineaTiempoDto;
      return `<div data-hito="${clave}"><span>${etiqueta}</span><strong>${escapar(clave === 'inicio' ? fecha(dato.fechaHora ?? dato.fecha) : tiempo(fila, dato))}</strong>
        <span>${escapar(clave === 'inicio' ? fuente(dato.fuente) : dato.fecha ? fecha(dato.fechaHora ?? dato.fecha) : 'Sin evento registrado')}</span></div>`;
    }).join('')}</div>
    ${fila.observacion ? `<p class="aviso observacion-caso">${escapar(fila.observacion)}</p>` : ''}
    ${graficoCronologia(fila)}
    ${!fila.ofertasRecibidas?.length ? '<p class="nota">Esta emergencia todavía no tiene ofertas recibidas.</p>' : tabla(['Oferta / modalidad', 'Organización / recurso', 'Recepción', 'Desde inicio', 'Estado'],
      (fila.ofertasRecibidas ?? []).map((oferta, i) => [
        compuesto(`${i + 1}. #${oferta.ofertaId}`, oferta.ofertaConjuntaId === null ? 'Individual' : `Conjunta #${oferta.ofertaConjuntaId}`),
        compuesto(oferta.organizacion || 'Sin organización', `${oferta.recurso || 'Sin recurso'} - Cantidad: ${formatoNumero(oferta.cantidad)}`),
        texto(fecha(oferta.recepcion.fechaHora ?? oferta.recepcion.fecha)), texto(tiempo(fila, oferta.recepcion)),
        texto(etiquetaEstadoOferta(oferta.estadoOferta)),
      ]), [18, 30, 20, 14, 18])}
  </article>`).join('');
}

function seccionCompacta(id: IndicadorExportable, data: ReporteAuditor): boolean {
  switch (id) {
    case 'totales': case 'proyectos': return true;
    case 'gravedad': return (data.emergenciasPorGravedad?.length ?? 0) <= 10;
    case 'etapas': return (data.emergenciasPorEtapa?.length ?? 0) <= 10;
    case 'ofertas-estado': return (data.ofertasPorEstado?.length ?? 0) <= 10;
    case 'suministros': return (data.suministrosPorTipo?.length ?? 0) <= 10;
    case 'cobertura': return (data.coberturaNecesidades?.porTipoRecurso.length ?? 0) <= 8;
    case 'ranking-ongs': return (data.rankingOngs?.organizaciones.length ?? 0) <= 8;
    case 'bonita-estados': return (data.estadosCasosBonita?.procesos.length ?? 0) <= 8;
    case 'bonita-usuarios': return (data.actividadUsuariosBonita?.usuarios.length ?? 0) <= 8;
    default: return false;
  }
}

function contenidoIndicador(id: IndicadorExportable, data: ReporteAuditor): string {
  switch (id) {
    case 'totales': {
      const t = data.totales;
      return t ? metricas([['Emergencias', t.emergencias], ['Convocatorias publicadas', t.convocatoriasPublicadas],
        ['Ofertas recibidas', t.ofertasRecibidas], ['Ofertas adjudicadas', t.ofertasAdjudicadas],
        ['Proyectos en curso', t.proyectosEnCurso], ['Proyectos finalizados', t.proyectosFinalizados],
        ['Suministros movilizados', t.suministrosMovilizados]]) : aviso('No se recibieron datos de este indicador.');
    }
    case 'proyectos': {
      const p = data.proyectos;
      if (!p) return aviso('No se recibieron datos de este indicador.');
      const total = p.enCurso + p.finalizados + p.sinProyecto;
      return metricas([['En curso', p.enCurso], ['Finalizados', p.finalizados], ['Sin proyecto asignado', p.sinProyecto]])
        + `<div class="estado-proyectos">${[p.enCurso, p.finalizados, p.sinProyecto].map((valor, i) =>
          `<i style="width:${total ? valor / total * 100 : 0}%;background:${['#137b83', '#183246', '#dce8eb'][i]}"></i>`).join('')}</div>
          <p class="leyenda">En curso / Finalizados / Sin proyecto asignado</p>`
        + tabla(['Indicador', 'Resultado'], [[texto('Porcentaje de proyectos finalizados'), texto(`${formatoNumero(p.porcentajeFinalizados)}%`)],
          [texto('Duración promedio de los proyectos finalizados'), texto(horas(p.duracionPromedioFinalizadosHoras))]], [72, 28]);
    }
    case 'gravedad': return distribucion(data.emergenciasPorGravedad ?? [], 'Emergencias');
    case 'etapas': return distribucion(data.emergenciasPorEtapa ?? [], 'Emergencias', etiquetaEtapa);
    case 'ofertas-estado': return distribucion(data.ofertasPorEstado ?? [], 'Ofertas', etiquetaEstadoOferta);
    case 'suministros': return distribucion(data.suministrosPorTipo ?? [], 'Unidades');
    case 'cobertura': {
      const c = data.coberturaNecesidades;
      if (!c) return aviso('No se recibieron datos de este indicador.');
      return metricas([['Unidades requeridas', c.unidadesRequeridas], ['Unidades ofertadas', c.unidadesOfertadas],
        ['Unidades validadas', c.unidadesValidadas], ['Unidades adjudicadas', c.unidadesAdjudicadas],
        ['Cobertura ofertada', `${formatoNumero(c.porcentajeCoberturaOfertada)}%`], ['Cobertura adjudicada', `${formatoNumero(c.porcentajeCoberturaAdjudicada)}%`]])
        + `<p class="nota">Convocatorias con reapertura: ${formatoNumero(c.convocatoriasConReapertura)}. Con cobertura parcial: ${formatoNumero(c.convocatoriasConCoberturaParcial)}.</p>`
        + tabla(['Recurso', 'Requeridas', 'Ofertadas', 'Adjudicadas', 'Cobertura'], c.porTipoRecurso.map((r) => [
          texto(r.recurso), cantidad(r.unidadesRequeridas), cantidad(r.unidadesOfertadas), cantidad(r.unidadesAdjudicadas), texto(`${formatoNumero(r.porcentajeCoberturaAdjudicada)}%`),
        ]), [36, 16, 16, 16, 16]);
    }
    case 'ranking-ongs': {
      const r = data.rankingOngs;
      if (!r) return aviso('No se recibieron datos de este indicador.');
      return `<p class="nota">${formatoNumero(r.totalOrganizacionesParticipantes)} organizaciones participantes. Ordenadas por unidades movilizadas.</p>`
        + tabla(['Pos.', 'Organización', 'Ofertas presentadas', 'Adjudicadas', 'Unidades movilizadas', 'Participaciones conjuntas'], r.organizaciones.map((o, i) => [
          cantidad(i + 1), texto(o.organizacionNombre), cantidad(o.ofertasPresentadas), cantidad(o.ofertasAdjudicadas), cantidad(o.unidadesMovilizadas), cantidad(o.participacionesEnConsorcio),
        ]), [7, 33, 15, 15, 15, 15]);
    }
    case 'parciales-emergencias': return ofertasPorEmergencia(data, true);
    case 'conjuntas-emergencias': return ofertasPorEmergencia(data, false);
    case 'linea-tiempo-emergencias': return cronologias(data);
    case 'bonita-estados': {
      const e = data.estadosCasosBonita;
      if (!e) return aviso('No se recibieron datos de este indicador.');
      if (!e.disponible) return aviso(e.mensaje || 'Bonita no disponible.');
      return metricas([['Casos activos', e.casosActivos], ['Casos finalizados', e.casosFinalizados], ['Tareas fallidas', e.tareasFallidas],
        ['Versiones desplegadas', e.versionesProcesoDesplegadas], ['Tasa de finalización', `${formatoNumero(e.tasaFinalizacionPorcentaje)}%`]])
        + tabla(['Proceso', 'Versión', 'Estado'], e.procesos.map((p) => [
          compuesto(p.nombre, `ID: ${p.id}`), texto(p.version), texto(p.estadoActivacion === 'ENABLED' ? 'Habilitado' : p.estadoActivacion),
        ]), [62, 14, 24]);
    }
    case 'bonita-usuarios': {
      const a = data.actividadUsuariosBonita;
      if (!a) return aviso('No se recibieron datos de este indicador.');
      if (!a.disponible) return aviso(a.mensaje || 'Bonita no disponible.');
      return metricas([['Tareas completadas', a.totalTareasCompletadas], ['Actores activos', a.usuarios.length]])
        + tabla(['Usuario / actor', 'Tareas completadas', 'Tiempo promedio'], a.usuarios.map((u) => [
          texto(u.usuario), cantidad(u.tareasCompletadas), texto(horas(u.promedioHoras)),
        ]), [54, 23, 23]);
    }
  }
}

export function crearHtmlReporteAuditor(data: IndicadoresDto, vista: VistaTablero, seleccion: SeleccionExportacion): string {
  const reporte = prepararReporte(data, vista, seleccion);
  const opciones = opcionesDeExportacion(vista).filter((opcion) => seleccion === 'vista' || opcion.id === seleccion);
  const titulo = seleccion === 'vista' ? 'Informe de indicadores' : opciones[0].etiqueta;
  const periodo = reporte.desde || reporte.hasta
    ? `${reporte.desde ? fecha(reporte.desde) : 'Inicio'} al ${reporte.hasta ? fecha(reporte.hasta) : 'Sin límite superior'}` : 'Todo el historial';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)} - RescueSync</title>
    <meta name="viewport" content="width=device-width,initial-scale=1"><style>${ESTILOS_REPORTE_AUDITOR}</style></head>
    <body><main class="documento">
      <header class="portada"><div class="marca"><strong>RESCUESYNC</strong><span>Reporte de auditoría</span></div>
        <p class="antetitulo">${escapar(ETIQUETAS_VISTAS[vista])}</p><h1>${escapar(titulo)}</h1>
        <dl class="metadatos"><div><dt>Período aplicado</dt><dd>${escapar(periodo)}</dd></div>
          <div><dt>Alcance</dt><dd>${seleccion === 'vista' ? opciones.length + ' indicadores de la vista' : 'Indicador seleccionado'}</dd></div>
          <div><dt>Fuentes de datos</dt><dd>${escapar(fuente(reporte.fuente))}</dd></div>
          <div><dt>Datos generados</dt><dd>${escapar(fecha(reporte.generadoEn))}</dd></div></dl>
        <p class="criterio">El período se aplica a la fecha de registro de la emergencia. Los valores reflejan el estado de los datos al momento de la consulta.</p>
      </header>
      ${opciones.map((opcion, i) => `<section class="seccion ${seccionCompacta(opcion.id, reporte) ? 'compacta' : ''}" data-indicador="${opcion.id}">
        <header class="titulo-seccion"><span class="indice">${String(i + 1).padStart(2, '0')}</span><div>
          <h2>${escapar(opcion.etiqueta)}</h2><span class="fuente">${escapar(fuente(reporte.fuentesPorSeccion[opcion.campo]))}</span></div></header>
        ${contenidoIndicador(opcion.id, reporte)}</section>`).join('')}
    </main></body></html>`;
}
