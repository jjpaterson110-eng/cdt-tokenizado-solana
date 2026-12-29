// Paso 6: orden judicial. (a) Embargo: el agente congela la cuenta de Bruno y Bruno ya
// no puede mover su CDT. (b) Entrega por orden judicial: en UNA transacción atómica el
// agente descongela, mueve los tokens con su facultad de delegado permanente (sin la
// firma de Bruno) a la cuenta de depósitos judiciales y vuelve a congelar.
import { TOKEN_2022_PROGRAM_ID, createAssociatedTokenAccountIdempotentInstruction, createFreezeAccountInstruction } from '@solana/spl-token';
import { CDT, OPERACIONES } from '../src/config.js';
import { enviar, enviarEsperandoRechazo } from '../src/red.js';
import { guardarEstado, iniciarPaso, registrarTx } from '../src/estado.js';
import { aPesos, contexto, ejecutarSiEsPrincipal, resumenCuenta } from '../src/contexto.js';
import { kycAprobado } from '../src/kyc.js';
import { instruccionThaw } from './02-vinculacion-kyc.js';
import { instruccionTransferencia } from './04-mercado-secundario.js';
import { bloqueado, info, linkTx, ok, pesos, titulo } from '../src/formato.js';

export async function embargar() {
  titulo('PASO 6 · Orden judicial: embargo y entrega por el delegado permanente');
  const ctx = await contexto();
  const reg = iniciarPaso(ctx.estado, '06-embargo');
  const emisor = ctx.llave('emisor');
  const agente = ctx.llave('agente-cumplimiento');
  const congelar = (rol) => createFreezeAccountInstruction(ctx.ata(rol), ctx.mint, agente.publicKey, [], TOKEN_2022_PROGRAM_ID);

  // (a) Embargo
  const f1 = await enviar([congelar('inversionista-bruno')], [emisor, agente]);
  registrarTx(reg, 'Orden de embargo: el agente congela la cuenta de Bruno', f1, 'Confirmada', '6. Embargo: freeze de la cuenta de Bruno');
  ok('Cuenta de Bruno congelada por orden de embargo');

  const intento = OPERACIONES.intentoBrunoEmbargado;
  const rechazo = await enviarEsperandoRechazo(
    [instruccionTransferencia(ctx, 'inversionista-bruno', 'inversionista-ana', intento)],
    [emisor, ctx.llave('inversionista-bruno')],
  );
  registrarTx(reg, `Bruno (embargado) intenta transferir ${pesos(intento)} a Ana`, rechazo.firma, `Rechazada en la cadena: ${rechazo.motivo}`, '6. Control: Bruno embargado intenta vender');
  bloqueado(`Bruno no puede disponer del título: "${rechazo.motivo}"`);
  info(`Prueba: ${linkTx(rechazo.firma)}`);

  // (b) Entrega por orden judicial a la cuenta de depósitos judiciales (institucional, con KYC).
  if (!kycAprobado('deposito-judicial')) throw new Error('La cuenta de depósitos judiciales no está vinculada');
  const deposito = ctx.llave('deposito-judicial');
  const f2 = await enviar(
    [
      createAssociatedTokenAccountIdempotentInstruction(emisor.publicKey, ctx.ata('deposito-judicial'), deposito.publicKey, ctx.mint, TOKEN_2022_PROGRAM_ID),
      instruccionThaw(ctx, 'deposito-judicial'),
    ],
    [emisor, agente],
  );
  ctx.estado.cuentas['deposito-judicial'] = deposito.publicKey.toBase58();
  ctx.estado.cuentasToken['deposito-judicial'] = ctx.ata('deposito-judicial').toBase58();
  registrarTx(reg, 'Se abre y habilita la cuenta de depósitos judiciales', f2);

  const saldoBruno = aPesos((await ctx.cuenta('inversionista-bruno')).amount, CDT.decimales);
  const f3 = await enviar(
    [
      instruccionThaw(ctx, 'inversionista-bruno'),
      instruccionTransferencia(ctx, 'inversionista-bruno', 'deposito-judicial', saldoBruno, 'agente-cumplimiento'),
      congelar('inversionista-bruno'),
    ],
    [emisor, agente], // Bruno NO firma: actúa el delegado permanente
  );
  registrarTx(reg, `Entrega por orden judicial: el delegado permanente traslada ${pesos(saldoBruno)} de Bruno a depósitos judiciales (thaw + transfer + freeze atómicos, sin firma de Bruno)`, f3, 'Confirmada', '6. Orden judicial: el delegado permanente traslada el saldo de Bruno');
  ok(`Delegado permanente trasladó ${pesos(saldoBruno)} sin la firma del titular`);
  info(linkTx(f3));

  const saldos = [];
  for (const rol of ['inversionista-ana', 'inversionista-bruno', 'deposito-judicial']) saldos.push(await resumenCuenta(ctx, rol, CDT.decimales));
  console.table(saldos);
  reg.resultados = {
    'Bruno embargado intenta vender': `rechazada: "${rechazo.motivo}"`,
    'Traslado por delegado permanente': `${pesos(saldoBruno)} a depósitos judiciales, sin firma de Bruno, en una sola transacción`,
    'Saldos nominales': saldos.map((s) => `${s.rol}: ${pesos(s.saldoNominalCOP)} (congelada = ${s.congelada})`).join('; '),
  };
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, embargar);
