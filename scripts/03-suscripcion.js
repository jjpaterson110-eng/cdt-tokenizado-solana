// Paso 3: suscripción. El emisor acuña (coloca) el CDT en la cuenta habilitada de Ana.
// Como control adicional se intenta colocar en la cuenta de Carlos (sin KYC): la
// cadena lo rechaza porque la cuenta está congelada.
import { TOKEN_2022_PROGRAM_ID, createMintToCheckedInstruction, getMint } from '@solana/spl-token';
import { CDT } from '../src/config.js';
import { enviar, enviarEsperandoRechazo } from '../src/red.js';
import { guardarEstado, iniciarPaso, registrarTx } from '../src/estado.js';
import { aPesos, aUnidades, contexto, ejecutarSiEsPrincipal } from '../src/contexto.js';
import { kycAprobado } from '../src/kyc.js';
import { bloqueado, info, linkTx, ok, pesos, titulo } from '../src/formato.js';

export async function suscribir() {
  titulo('PASO 3 · Suscripción: el emisor coloca el CDT');
  const ctx = await contexto();
  const emisor = ctx.llave('emisor');
  const reg = iniciarPaso(ctx.estado, '03-suscripcion');

  // Control fuera de la cadena (lista blanca) + control en la cadena (cuenta congelada).
  if (!kycAprobado('inversionista-ana')) throw new Error('Ana no tiene KYC aprobado');
  const firma = await enviar(
    [createMintToCheckedInstruction(ctx.mint, ctx.ata('inversionista-ana'), emisor.publicKey, aUnidades(CDT.valorNominalEmision), CDT.decimales, [], TOKEN_2022_PROGRAM_ID)],
    [emisor],
  );
  registrarTx(reg, `Suscripción: se acuñan ${pesos(CDT.valorNominalEmision)} nominales a Ana`, firma, 'Confirmada', `3. Suscripción: ${pesos(CDT.valorNominalEmision)} nominales a Ana`);
  ok(`Ana suscribe ${pesos(CDT.valorNominalEmision)} de valor nominal`);

  // Prueba negativa: colocar en una cuenta sin KYC (el script NO consulta la lista
  // blanca a propósito, para demostrar que la cadena lo impide por sí sola).
  const rechazo = await enviarEsperandoRechazo(
    [createMintToCheckedInstruction(ctx.mint, ctx.ata('inversionista-carlos'), emisor.publicKey, aUnidades(1_000_000), CDT.decimales, [], TOKEN_2022_PROGRAM_ID)],
    [emisor],
  );
  registrarTx(reg, 'Intento de colocar 1.000.000 nominales a Carlos (sin KYC)', rechazo.firma, `Rechazada en la cadena: ${rechazo.motivo}`, '3. Control: colocar a Carlos (sin KYC)');
  bloqueado(`Colocar a Carlos (sin KYC) fue rechazado: "${rechazo.motivo}"`);
  info(`Prueba: ${linkTx(rechazo.firma)}`);

  const m = await getMint(ctx.conexion, ctx.mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
  const ana = await ctx.cuenta('inversionista-ana');
  info(`Suministro en circulación: ${pesos(aPesos(m.supply))} nominales; saldo de Ana: ${pesos(aPesos(ana.amount))}`);
  reg.resultados = {
    'Colocado a Ana (KYC aprobado)': pesos(CDT.valorNominalEmision),
    'Colocación a Carlos (sin KYC)': `rechazada por la cadena: "${rechazo.motivo}"`,
    'Suministro en circulación': pesos(aPesos(m.supply)),
  };
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, suscribir);
