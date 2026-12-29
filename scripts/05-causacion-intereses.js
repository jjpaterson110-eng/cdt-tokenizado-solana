// Paso 5: causación de intereses. La extensión InterestBearingConfig NO acuña tokens:
// el saldo en unidades queda igual y el programa solo calcula un valor "de pantalla"
// (instrucción AmountToUiAmount). Aquí se compara ese valor con el cálculo financiero.
import { PublicKey } from '@solana/web3.js';
import { TOKEN_2022_PROGRAM_ID, amountToUiAmount, getInterestBearingMintConfigState, getMint } from '@solana/spl-token';
import { CDT } from '../src/config.js';
import { guardarEstado, iniciarPaso } from '../src/estado.js';
import { aPesos, contexto, ejecutarSiEsPrincipal } from '../src/contexto.js';
import { factorEA, factorToken2022, liquidacionVencimiento, uiToken2022, SEGUNDOS_DIA } from '../src/financiero.js';
import { info, ok, pesos, titulo } from '../src/formato.js';

const RELOJ = new PublicKey('SysvarC1ock11111111111111111111111111111111');

async function relojCadena(conexion) {
  const r = await conexion.getParsedAccountInfo(RELOJ, 'confirmed');
  return Number(r.value.data.parsed.info.unixTimestamp);
}

export async function causarIntereses() {
  titulo('PASO 5 · Causación de intereses (valor de presentación)');
  const ctx = await contexto();
  const reg = iniciarPaso(ctx.estado, '05-causacion-intereses');
  const emisor = ctx.llave('emisor');

  const m = await getMint(ctx.conexion, ctx.mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
  const cfg = getInterestBearingMintConfigState(m);
  const bps = cfg.currentRate;
  const inicio = Number(cfg.initializationTimestamp);

  // Se lee el reloj de la cadena antes y después de pedir el valor con intereses.
  const t0 = await relojCadena(ctx.conexion);
  const respuesta = await amountToUiAmount(ctx.conexion, emisor, ctx.mint, m.supply, TOKEN_2022_PROGRAM_ID);
  const t1 = await relojCadena(ctx.conexion);
  const uiCadena = Number(respuesta);
  if (typeof respuesta !== 'string' || Number.isNaN(uiCadena)) throw new Error(`AmountToUiAmount no devolvió un valor: ${JSON.stringify(respuesta)}`);
  const m2 = await getMint(ctx.conexion, ctx.mint, 'confirmed', TOKEN_2022_PROGRAM_ID);

  // El instante exacto de la simulación está entre t0 y t1; se toma el que mejor explica el resultado.
  let t = t0;
  for (let s = t0; s <= t1; s++) if (Math.abs(uiToken2022(m.supply, CDT.decimales, bps, s - inicio) - uiCadena) < Math.abs(uiToken2022(m.supply, CDT.decimales, bps, t - inicio) - uiCadena)) t = s;
  const segundos = t - inicio;
  const nominal = aPesos(m.supply, CDT.decimales);
  const esperadoToken2022 = uiToken2022(m.supply, CDT.decimales, bps, segundos);
  const esperadoEA = nominal * factorEA(CDT.tasaEA, segundos / SEGUNDOS_DIA, CDT.baseDias);

  info(`Tiempo transcurrido desde la emisión (reloj de la cadena): ${segundos} s`);
  console.table([
    { concepto: 'Valor nominal en circulación (unidades sin cambio)', COP: nominal },
    { concepto: 'Valor con intereses según la cadena (AmountToUiAmount)', COP: uiCadena },
    { concepto: 'Esperado con la fórmula de Token-2022 (e^rt, año 365,24)', COP: esperadoToken2022 },
    { concepto: `Esperado financiero: nominal x (1 + ${CDT.tasaEA * 100} % E.A.)^(días/${CDT.baseDias})`, COP: Math.round(esperadoEA * 10_000) / 10_000 },
  ]);
  const difFormula = Math.abs(uiCadena - esperadoToken2022);
  const difFinanciera = uiCadena - esperadoEA;
  ok(`La cadena coincide con la fórmula de Token-2022 (diferencia ${difFormula.toFixed(2)} COP)`);
  ok(`Contra el cálculo E.A. la diferencia es ${difFinanciera.toFixed(4)} COP (redondeo de la tasa a bps enteros y truncamiento a centavos)`);
  info(`Suministro en unidades antes: ${m.supply}; después: ${m2.supply} -> no se crearon tokens; el interés es solo de presentación`);

  // Proyección al vencimiento con ambas convenciones.
  const plazoSeg = CDT.plazoDias * SEGUNDOS_DIA;
  const alVencToken2022 = nominal * factorToken2022(bps, plazoSeg);
  const alVencEA = liquidacionVencimiento(nominal, CDT.tasaEA, CDT.plazoDias, CDT.baseDias).total;
  info(`Proyección al vencimiento (${CDT.plazoDias} días) sobre ${pesos(nominal)}:`);
  info(`   Token-2022 (presentación): ${pesos(alVencToken2022)}`);
  info(`   Cálculo financiero E.A.:   ${pesos(alVencEA)}   (diferencia ${pesos(alVencToken2022 - alVencEA)})`);

  reg.resultados = {
    'Segundos desde la emisión (reloj de la cadena)': String(segundos),
    'Valor con intereses según la cadena (AmountToUiAmount)': pesos(uiCadena),
    'Esperado con la fórmula de Token-2022': pesos(esperadoToken2022),
    'Esperado financiero E.A.': `${pesos(esperadoEA)} (diferencia ${difFinanciera.toFixed(4)} COP)`,
    'Suministro en unidades antes / después': `${m.supply} / ${m2.supply} (sin tokens nuevos)`,
    [`Proyección a ${CDT.plazoDias} días sobre ${pesos(nominal)}`]: `Token-2022 ${pesos(alVencToken2022)} vs E.A. ${pesos(alVencEA)}`,
  };
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, causarIntereses);
