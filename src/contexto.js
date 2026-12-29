import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PublicKey } from '@solana/web3.js';
import { TOKEN_2022_PROGRAM_ID, getAccount, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { cargarLlave } from './claves.js';
import { conectarDevnet } from './red.js';
import { leerEstado, requerirMint } from './estado.js';

/** true si el módulo se ejecutó directamente con `node scripts/xx.js`. */
export function esPrincipal(metaUrl) {
  if (!process.argv[1]) return false;
  const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
  return norm(resolve(process.argv[1])) === norm(fileURLToPath(metaUrl));
}

/** Corre un paso como script independiente, con manejo de errores legible. */
export function ejecutarSiEsPrincipal(metaUrl, fn) {
  if (!esPrincipal(metaUrl)) return;
  fn().then(
    () => process.exit(0),
    (e) => {
      console.error(`\n[ERROR] ${e.message}`);
      if (e.logs) console.error(e.logs.join('\n'));
      process.exit(1);
    },
  );
}

export async function contexto({ conMint = true } = {}) {
  const conexion = await conectarDevnet();
  const estado = leerEstado();
  const mint = conMint ? new PublicKey(requerirMint(estado)) : null;
  const llave = (rol) => cargarLlave(rol);
  const ata = (rol) => getAssociatedTokenAddressSync(mint, llave(rol).publicKey, false, TOKEN_2022_PROGRAM_ID);
  const cuenta = (rol) => getAccount(conexion, ata(rol), 'confirmed', TOKEN_2022_PROGRAM_ID);
  return { conexion, estado, mint, llave, ata, cuenta };
}

/** Saldo nominal (en pesos) y estado de congelamiento de una cuenta del CDT. */
export async function resumenCuenta(ctx, rol, decimales) {
  try {
    const c = await ctx.cuenta(rol);
    return { rol, saldoNominalCOP: Number(c.amount) / 10 ** decimales, congelada: c.isFrozen };
  } catch {
    return { rol, saldoNominalCOP: 0, congelada: '(sin cuenta)' };
  }
}

/** Pesos de valor nominal <-> unidades mínimas del token (2 decimales = centavos). */
export const aUnidades = (pesosNominales, decimales = 2) => BigInt(Math.round(pesosNominales * 10 ** decimales));
export const aPesos = (unidades, decimales = 2) => Number(unidades) / 10 ** decimales;
