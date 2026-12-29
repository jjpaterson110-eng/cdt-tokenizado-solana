// Manejo de llaves de PRUEBA para devnet. Se guardan en .keys/ (ignorado por git).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Keypair } from '@solana/web3.js';
import { DIR_LLAVES } from './rutas.js';

function ruta(rol) {
  return resolve(DIR_LLAVES, `${rol}.json`);
}

export function existeLlave(rol) {
  return existsSync(ruta(rol));
}

export function cargarLlave(rol) {
  if (!existeLlave(rol)) {
    throw new Error(`No existe la llave "${rol}". Corre primero: npm run setup`);
  }
  const bytes = JSON.parse(readFileSync(ruta(rol), 'utf8'));
  return Keypair.fromSecretKey(Uint8Array.from(bytes));
}

export function crearLlave(rol, { sobrescribir = false } = {}) {
  mkdirSync(DIR_LLAVES, { recursive: true });
  if (existeLlave(rol) && !sobrescribir) return cargarLlave(rol);
  const kp = Keypair.generate();
  writeFileSync(ruta(rol), JSON.stringify(Array.from(kp.secretKey)));
  return kp;
}
