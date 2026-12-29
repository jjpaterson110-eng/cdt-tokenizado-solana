import { EXPLORER } from './config.js';

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 6 });

export const pesos = (x) => cop.format(x);
export const numero = (x) => num.format(x);
export const pct = (x, d = 4) => `${(x * 100).toFixed(d).replace('.', ',')} %`;

export const linkTx = (firma) => `${EXPLORER}/tx/${firma}?cluster=devnet`;
export const linkCuenta = (pk) => `${EXPLORER}/address/${pk}?cluster=devnet`;

export function titulo(texto) {
  const barra = '='.repeat(Math.max(60, texto.length + 4));
  console.log(`\n${barra}\n  ${texto}\n${barra}`);
}

export function ok(texto) {
  console.log(`  [OK]    ${texto}`);
}

export function bloqueado(texto) {
  console.log(`  [BLOQ]  ${texto}`);
}

export function info(texto) {
  console.log(`          ${texto}`);
}

export function tabla(filas) {
  console.table(filas);
}
