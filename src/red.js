// Conexión a devnet y envío de transacciones.
import { Connection, Transaction, TransactionExpiredBlockheightExceededError } from '@solana/web3.js';
import { GENESIS_DEVNET, RPC_URL } from './config.js';

let conexion;

/** Devuelve una conexión SOLO si el nodo es devnet (se verifica el hash génesis). */
export async function conectarDevnet() {
  if (conexion) return conexion;
  const c = new Connection(RPC_URL, 'confirmed');
  const genesis = await c.getGenesisHash();
  if (genesis !== GENESIS_DEVNET) {
    throw new Error(`El RPC ${RPC_URL} no es devnet (génesis ${genesis}). Este prototipo se niega a correr fuera de devnet.`);
  }
  conexion = c;
  return c;
}

/**
 * Punto de inyección para pruebas locales (por ejemplo, un simulador en memoria).
 * Solo se usa desde código de prueba; los scripts siempre pasan por conectarDevnet().
 */
export function usarConexionDePrueba(c) {
  conexion = c;
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function firmarYEnviar(c, instrucciones, firmantes, skipPreflight) {
  const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash('confirmed');
  const tx = new Transaction({ feePayer: firmantes[0].publicKey, blockhash, lastValidBlockHeight }).add(...instrucciones);
  tx.sign(...firmantes);
  const firma = await c.sendRawTransaction(tx.serialize(), { skipPreflight, maxRetries: 5 });
  const conf = await c.confirmTransaction({ signature: firma, blockhash, lastValidBlockHeight }, 'confirmed');
  return { firma, err: conf.value.err };
}

/**
 * Envía una transacción que DEBE salir bien. El primer firmante paga la comisión.
 * Si el blockhash expira (la transacción nunca entró a un bloque) se reintenta.
 */
export async function enviar(instrucciones, firmantes) {
  const c = await conectarDevnet();
  for (let intento = 1; ; intento++) {
    try {
      const { firma, err } = await firmarYEnviar(c, instrucciones, firmantes, false);
      if (err) throw new Error(`Transacción ${firma} falló: ${JSON.stringify(err)}`);
      return firma;
    } catch (e) {
      if (e instanceof TransactionExpiredBlockheightExceededError && intento < 3) {
        await esperar(2_000);
        continue;
      }
      throw e;
    }
  }
}

/**
 * Envía una transacción que DEBE fallar (prueba de un control). Se omite la
 * simulación previa para que el intento quede registrado en la cadena y se pueda
 * ver en Solana Explorer como evidencia. Devuelve la firma, el error y los logs.
 */
export async function enviarEsperandoRechazo(instrucciones, firmantes) {
  const c = await conectarDevnet();
  const { firma, err } = await firmarYEnviar(c, instrucciones, firmantes, true);
  if (!err) throw new Error(`Se esperaba un rechazo y la transacción ${firma} fue aceptada: el control NO funcionó`);
  let logs = [];
  for (let i = 0; i < 10 && logs.length === 0; i++) {
    const tx = await c.getTransaction(firma, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
    logs = tx?.meta?.logMessages ?? [];
    if (logs.length === 0) await esperar(1_500);
  }
  const motivo = logs.find((l) => /Error:/.test(l))?.replace(/^Program log: /, '') ?? JSON.stringify(err);
  return { firma, err, motivo, logs };
}
