// Simulación del proceso de vinculación (KYC). La decisión vive fuera de la cadena;
// la cadena solo ejecuta la consecuencia: descongelar (thaw) o no la cuenta.
import { readFileSync } from 'node:fs';
import { ARCHIVO_KYC } from './rutas.js';

export function listaBlanca() {
  return JSON.parse(readFileSync(ARCHIVO_KYC, 'utf8')).inversionistas;
}

export function registroKyc(rol) {
  const r = listaBlanca().find((x) => x.rol === rol);
  if (!r) throw new Error(`"${rol}" no está en la lista de vinculación`);
  return r;
}

export function kycAprobado(rol) {
  return registroKyc(rol).kyc === 'aprobado';
}
