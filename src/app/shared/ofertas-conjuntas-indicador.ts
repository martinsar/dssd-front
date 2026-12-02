import { ETIQUETA_ESTADO_OFERTA } from './etiquetas';

export const ESTADOS_LOTES_CONJUNTOS = [
  ...Object.entries(ETIQUETA_ESTADO_OFERTA).map(([id, etiqueta]) => ({ id, etiqueta })),
  { id: 'SIN_ESTADO', etiqueta: 'Sin estado' },
];

const ESTADOS_CASO: Record<string, string> = {
  ACTIVO: 'Activo',
  FINALIZADO: 'Finalizado',
  SUSPENDIDO: 'Suspendido',
  CANCELADO: 'Cancelado',
  FALLIDO: 'Fallido',
  SIN_CASO_ASOCIADO: 'Sin caso asociado',
  CASO_NO_ENCONTRADO: 'Caso no encontrado',
  BONITA_NO_DISPONIBLE: 'Bonita no disponible',
};

export function etiquetaEstadoCaso(estado: string): string {
  return ESTADOS_CASO[estado] ?? estado;
}
