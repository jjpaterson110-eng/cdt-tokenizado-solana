// Paso 2: vinculación. Cada inversionista abre su cuenta del CDT; por la extensión
// DefaultAccountState la cuenta NACE CONGELADA. El agente de cumplimiento solo la
// descongela (thaw) si la lista blanca de KYC dice "aprobado".
import { ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, createAssociatedTokenAccountIdempotentInstruction, createThawAccountInstruction } from '@solana/spl-token';
import { enviar } from '../src/red.js';
import { guardarEstado, iniciarPaso, registrarTx } from '../src/estado.js';
import { contexto, ejecutarSiEsPrincipal } from '../src/contexto.js';
import { kycAprobado, registroKyc } from '../src/kyc.js';
import { bloqueado, info, ok, titulo } from '../src/formato.js';

export const INVERSIONISTAS = ['inversionista-ana', 'inversionista-bruno', 'inversionista-carlos'];

/** Abre la cuenta del CDT de `rol` (el emisor patrocina la renta). Devuelve la firma. */
export async function abrirCuenta(ctx, rol) {
  const emisor = ctx.llave('emisor');
  return enviar(
    [
      createAssociatedTokenAccountIdempotentInstruction(
        emisor.publicKey,
        ctx.ata(rol),
        ctx.llave(rol).publicKey,
        ctx.mint,
        TOKEN_2022_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID,
      ),
    ],
    [emisor],
  );
}

export function instruccionThaw(ctx, rol) {
  return createThawAccountInstruction(ctx.ata(rol), ctx.mint, ctx.llave('agente-cumplimiento').publicKey, [], TOKEN_2022_PROGRAM_ID);
}

export async function vincular() {
  titulo('PASO 2 · Vinculación (KYC): cuentas que nacen congeladas');
  const ctx = await contexto();
  const reg = iniciarPaso(ctx.estado, '02-vinculacion-kyc');
  const filas = [];

  for (const rol of INVERSIONISTAS) {
    const persona = registroKyc(rol);
    const firmaApertura = await abrirCuenta(ctx, rol);
    ctx.estado.cuentas[rol] = ctx.llave(rol).publicKey.toBase58();
    ctx.estado.cuentasToken[rol] = ctx.ata(rol).toBase58();
    registrarTx(reg, `${persona.nombre} abre su cuenta del CDT`, firmaApertura);
    const alAbrir = await ctx.cuenta(rol);
    info(`${persona.nombre}: cuenta ${ctx.ata(rol).toBase58()} creada -> congelada = ${alAbrir.isFrozen}`);

    if (kycAprobado(rol)) {
      const firma = await enviar([instruccionThaw(ctx, rol)], [ctx.llave('emisor'), ctx.llave('agente-cumplimiento')]);
      registrarTx(reg, `KYC aprobado: el agente descongela la cuenta de ${persona.nombre}`, firma, 'Confirmada', rol === 'inversionista-ana' ? '2. KYC aprobado: thaw de la cuenta de Ana (nació congelada)' : null);
      ok(`KYC aprobado (${persona.observacion}) -> cuenta habilitada`);
    } else {
      bloqueado(`KYC ${persona.kyc} (${persona.observacion}) -> la cuenta sigue congelada`);
    }
    const ahora = await ctx.cuenta(rol);
    filas.push({ inversionista: persona.nombre, kyc: persona.kyc, congeladaAlAbrir: alAbrir.isFrozen, congeladaAhora: ahora.isFrozen });
  }

  console.table(filas);
  reg.resultados = Object.fromEntries(
    filas.map((f) => [f.inversionista, `KYC ${f.kyc}; nació congelada = ${f.congeladaAlAbrir}; congelada ahora = ${f.congeladaAhora}`]),
  );
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, vincular);
