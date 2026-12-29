// Paso 0: genera las llaves de prueba y consigue SOL de devnet para el emisor.
// Solo el emisor necesita SOL: paga comisiones y la renta de todas las cuentas.
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { ROLES, RPC_URL } from '../src/config.js';
import { crearLlave } from '../src/claves.js';
import { conectarDevnet } from '../src/red.js';
import { guardarEstado, iniciarPaso, leerEstado, registrarTx } from '../src/estado.js';
import { ejecutarSiEsPrincipal } from '../src/contexto.js';
import { info, linkCuenta, ok, titulo } from '../src/formato.js';

// Una corrida completa cuesta menos de 0,02 SOL de devnet (renta + comisiones).
const SALDO_MINIMO = 0.05 * LAMPORTS_PER_SOL;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export async function prepararCuentas() {
  titulo('PASO 0 · Preparación de cuentas de prueba (devnet)');
  const conexion = await conectarDevnet();
  ok(`Conectado a devnet: ${RPC_URL}`);

  const estado = leerEstado();
  for (const rol of ROLES) {
    const kp = crearLlave(rol);
    estado.cuentas[rol] = kp.publicKey.toBase58();
    info(`${rol.padEnd(22)} ${kp.publicKey.toBase58()}`);
  }
  ok('Llaves de prueba listas en .keys/ (ignorado por git)');

  const emisor = estado.cuentas.emisor;
  let saldo = await conexion.getBalance(crearLlave('emisor').publicKey);
  info(`Saldo del emisor: ${saldo / LAMPORTS_PER_SOL} SOL`);
  if (saldo >= SALDO_MINIMO) {
    ok('Saldo suficiente; no se pide airdrop');
    guardarEstado(estado);
    return;
  }

  const reg = iniciarPaso(estado, '00-preparar-cuentas');
  for (let intento = 1; intento <= 5 && saldo < SALDO_MINIMO; intento++) {
    try {
      info(`Pidiendo airdrop de 1 SOL (intento ${intento}/5)...`);
      const firma = await conexion.requestAirdrop(crearLlave('emisor').publicKey, 1 * LAMPORTS_PER_SOL);
      const bh = await conexion.getLatestBlockhash('confirmed');
      await conexion.confirmTransaction({ signature: firma, ...bh }, 'confirmed');
      registrarTx(reg, 'Airdrop de 1 SOL de devnet al emisor', firma);
      saldo = await conexion.getBalance(crearLlave('emisor').publicKey);
      ok(`Airdrop confirmado. Saldo: ${saldo / LAMPORTS_PER_SOL} SOL`);
    } catch (e) {
      if (/faucet is closed|410/i.test(e.message)) {
        info('El faucet por RPC está cerrado en este clúster (HTTP 410); no tiene sentido reintentar.');
        break;
      }
      const espera = 10_000 * intento;
      info(`Airdrop rechazado (${e.message.split('\n')[0]}). Reintento en ${espera / 1000} s`);
      await esperar(espera);
    }
  }
  guardarEstado(estado);

  if (saldo < SALDO_MINIMO) {
    throw new Error(
      [
        'El faucet de devnet no entregó SOL (por RPC está cerrado o limitado por IP).',
        `  1. Abre https://faucet.solana.com, elige "devnet" y pide 1 SOL para: ${emisor}`,
        `     (cuenta: ${linkCuenta(emisor)})`,
        '  2. Luego corre: npm run demo',
      ].join('\n'),
    );
  }
}

ejecutarSiEsPrincipal(import.meta.url, prepararCuentas);
