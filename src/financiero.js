// Matemática financiera del CDT y su equivalencia con la extensión InterestBearingConfig.
//
// Token-2022 calcula el interés con capitalización CONTINUA y año de 365,24 días:
//     valor = monto * e^(tasa_bps/10000 * segundos / (365,24 * 86400))
// Un CDT colombiano se pacta en tasa EFECTIVA ANUAL (E.A.), típicamente base 365:
//     valor = nominal * (1 + EA)^(días / 365)
// Para que ambas coincidan se usa r = ln(1 + EA) * 365,24 / 365 y se redondea a
// puntos básicos enteros (la extensión solo acepta un i16 en bps). Ese redondeo
// deja una diferencia pequeña que el prototipo mide y muestra.

export const SEGUNDOS_DIA = 86_400;
export const SEGUNDOS_ANIO_TOKEN2022 = 60 * 60 * 24 * 365.24;

export function tasaContinuaExacta(tasaEA, baseDias = 365) {
  return Math.log(1 + tasaEA) * (365.24 / baseDias);
}

export function tasaEnBps(tasaEA, baseDias = 365) {
  const bps = Math.round(tasaContinuaExacta(tasaEA, baseDias) * 10_000);
  if (bps < -32_768 || bps > 32_767) throw new Error('La tasa no cabe en un i16 de puntos básicos');
  return bps;
}

/** Tasa E.A. (base `baseDias`) que realmente produce una tasa en bps de Token-2022. */
export function tasaEAImplicita(bps, baseDias = 365) {
  return Math.exp((bps / 10_000) * (baseDias / 365.24)) - 1;
}

/** Factor de crecimiento que aplica Token-2022 tras `segundos` a tasa `bps`. */
export function factorToken2022(bps, segundos) {
  return Math.exp(((bps / 10_000) * segundos) / SEGUNDOS_ANIO_TOKEN2022);
}

/** Factor de crecimiento financiero E.A. tras `dias` (pueden ser fraccionarios). */
export function factorEA(tasaEA, dias, baseDias = 365) {
  return (1 + tasaEA) ** (dias / baseDias);
}

/** Igual que el programa: monto entero * factor, truncado a la unidad mínima. */
export function uiToken2022(montoMinimo, decimales, bps, segundos) {
  return Math.trunc(Number(montoMinimo) * factorToken2022(bps, segundos)) / 10 ** decimales;
}

/** Pago al vencimiento en pesos (fuera de la cadena), antes de impuestos/retenciones. */
export function liquidacionVencimiento(nominal, tasaEA, plazoDias, baseDias = 365) {
  const total = redondear2(nominal * factorEA(tasaEA, plazoDias, baseDias));
  return { capital: nominal, intereses: redondear2(total - nominal), total };
}

export function redondear2(x) {
  return Math.round(x * 100) / 100;
}
