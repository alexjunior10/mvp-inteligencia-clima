/**
 * Registro de Conectores de Fuentes Oficiales y Especializadas — ANDES CLIMA (Entregable 3B)
 */

export * from './types';
export * from './gobpe.connector';
export * from './enfen.connector';
export * from './senamhi.connector';
export * from './cenepred.connector';
export * from './coen.connector';
export * from './agroperu.connector';
export * from './prensa-nacional.connector';

import type { OfficialSourceConnector } from './types';
import { EnfenConnector } from './enfen.connector';
import { SenamhiConnector } from './senamhi.connector';
import { CenepredConnector } from './cenepred.connector';
import { CoenIndeciConnector } from './coen.connector';
import {
  createAnaConnector,
  createIgpConnector,
  createIniaConnector,
  createMidagriConnector,
} from './gobpe.connector';
import { AgroperuConnector } from './agroperu.connector';
import { PrensaNacionalConnector } from './prensa-nacional.connector';

/**
 * Devuelve todos los conectores institucionales y editoriales registrados para 3B.
 */
export function createAllSourceConnectors(): OfficialSourceConnector[] {
  return [
    new EnfenConnector(),
    new SenamhiConnector(),
    new CenepredConnector(),
    new CoenIndeciConnector(),
    createMidagriConnector(),
    createAnaConnector(),
    createIniaConnector(),
    createIgpConnector(),
    new AgroperuConnector(),
    new PrensaNacionalConnector(),
  ];
}
