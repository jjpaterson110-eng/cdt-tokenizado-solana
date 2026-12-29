import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DIR_LLAVES = resolve(RAIZ, '.keys');
export const ARCHIVO_ESTADO = resolve(RAIZ, 'estado-devnet.json');
export const ARCHIVO_EVIDENCIA = resolve(RAIZ, 'evidencia-devnet.md');
export const ARCHIVO_README = resolve(RAIZ, 'README.md');
export const ARCHIVO_KYC = resolve(RAIZ, 'datos', 'lista-blanca-kyc.json');
