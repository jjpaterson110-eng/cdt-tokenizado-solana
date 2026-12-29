// Paso 7: vencimiento y redención. El delegado permanente quema los tokens de cada
// tenedor (sin su firma) y se calcula el pago en pesos que el emisor haría POR FUERA
// de la cadena (cuenta bancaria / sistema de pagos). En devnet no se puede esperar 180
// días, así que la liquidación se calcula a la fecha de vencimiento pactada.
import { TOKEN_2022_PROGRAM_ID, createBurnCheckedInstruction, getMint } from '@solana/spl-token';
import { CDT } from '../src/config.js';
import { enviar } from '../src/red.js';
import { guardarEstado, iniciarPaso, registrarTx } from '../src/estado.js';
import { aPesos, contexto, ejecutarSiEsPrincipal } from '../src/contexto.js';
import { liquidacionVencimiento } from '../src/financiero.js';
import { info, ok, pesos, titulo } from '../src/formato.js';

const TENEDORES = ['inversionista-ana', 'inversionista-bruno', 'inversionista-carlos', 'deposito-judicial'];

export async function vencer() {
  titulo('PASO 7 · Vencimiento: redención (quema) y liquidación en pesos');
  const ctx = await contexto();
  const reg = iniciarPaso(ctx.estado, '07-vencimiento');
  const emisor = ctx.llave('emisor');
  const agente = ctx.llave('agente-cumplimiento');
  const venc = ctx.estado.terminos?.fechaVencimiento ?? `${CDT.plazoDias} días`;

  const liquidacion = [];
  for (const rol of TENEDORES) {
    let cuenta;
    try {
      cuenta = await ctx.cuenta(rol);
    } catch {
      continue;
    }
    if (cuenta.amount === 0n) continue;
    if (cuenta.isFrozen) throw new Error(`La cuenta de ${rol} está congelada; hay que levantar la medida antes de redimir`);
    const nominal = aPesos(cuenta.amount, CDT.decimales);
    const firma = await enviar(
      [createBurnCheckedInstruction(ctx.ata(rol), ctx.mint, agente.publicKey, cuenta.amount, CDT.decimales, [], TOKEN_2022_PROGRAM_ID)],
      [emisor, agente], // el titular no firma: quema el delegado permanente
    );
    registrarTx(reg, `Redención: el delegado permanente quema ${pesos(nominal)} nominales de ${rol}`, firma, 'Confirmada', `7. Vencimiento: quema de ${pesos(nominal)} de ${rol}`);
    const pago = liquidacionVencimiento(nominal, CDT.tasaEA, CDT.plazoDias, CDT.baseDias);
    liquidacion.push({ tenedor: rol, capital: pago.capital, intereses: pago.intereses, pagoTotalCOP: pago.total });
    ok(`${rol}: ${pesos(nominal)} quemados`);
  }

  const m = await getMint(ctx.conexion, ctx.mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
  info(`Suministro en circulación tras la redención: ${m.supply}`);
  info(`Liquidación al ${venc} a ${CDT.tasaEA * 100} % E.A. por ${CDT.plazoDias} días (pago por fuera de la cadena, en COP, antes de impuestos y retenciones):`);
  console.table(liquidacion);
  const total = liquidacion.reduce((a, x) => a + x.pagoTotalCOP, 0);
  info(`Total a pagar por el emisor: ${pesos(total)}`);

  reg.resultados = {
    'Suministro tras la redención': String(m.supply),
    ...Object.fromEntries(liquidacion.map((x) => [`Pago a ${x.tenedor}`, `capital ${pesos(x.capital)} + intereses ${pesos(x.intereses)} = ${pesos(x.pagoTotalCOP)}`])),
    'Total a pagar fuera de la cadena': `${pesos(total)} (al ${venc}, antes de impuestos y retenciones)`,
  };
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, vencer);
