import { LineasTiempoEmergenciasDto } from '../../../models/indicadores.model';

export const MOCK_LINEA_TIEMPO: LineasTiempoEmergenciasDto = {
  fuente: 'DSSD_DB + BONITA_API', bonitaDisponible: true, mensaje: null,
  emergencias: [{
    emergenciaId: 12, tipoDesastre: 'Inundación', zonaAfectada: 'Berisso', caseId: 112,
    estadoBonita: 'ACTIVO', unidadTiempo: 'HORAS', observacion: null,
    ofertasRecibidas: [{
      ofertaId: 11, convocatoriaId: 7, ofertaConjuntaId: null, organizacion: 'Cruz Roja',
      recurso: 'Agua', cantidad: 100, estadoOferta: 'VALIDADA',
      recepcion: { fecha: '2026-11-01', fechaHora: '2026-11-01T10:00:00', transcurrido: 2, estado: 'REGISTRADO', fuente: 'DSSD_DB' },
    }],
    inicio: { fecha: '2026-11-01', fechaHora: '2026-11-01T08:00:00', transcurrido: 0, estado: 'REGISTRADO', fuente: 'BONITA_API' },
    primeraOferta: { fecha: '2026-11-01', fechaHora: '2026-11-01T10:00:00', transcurrido: 2, estado: 'REGISTRADO', fuente: 'DSSD_DB' },
    primeraAdjudicacion: { fecha: '2026-11-01', fechaHora: '2026-11-01T13:00:00', transcurrido: 5, estado: 'REGISTRADO', fuente: 'DSSD_DB' },
  }],
};
