// Estado público de la corrida (direcciones y firmas, nunca llaves privadas)
// y generación del archivo de evidencia en Markdown.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ARCHIVO_ESTADO, ARCHIVO_EVIDENCIA, ARCHIVO_README } from './rutas.js';
import { linkCuenta, linkTx } from './formato.js';

export const PASOS = {
  '00-preparar-cuentas': 'Preparación: llaves de prueba y SOL de devnet',
  '01-emision': '1. Emisión del CDT (mint Token-2022 con extensiones)',
  '02-vinculacion-kyc': '2. Vinculación / KYC',
  '03-suscripcion': '3. Suscripción',
  '04-mercado-secundario': '4. Mercado secundario controlado',
  '05-causacion-intereses': '5. Causación de intereses',
  '06-embargo': '6. Orden judicial / embargo',
  '07-vencimiento': '7. Vencimiento y redención',
};

export function leerEstado() {
  if (!existsSync(ARCHIVO_ESTADO)) return { red: 'devnet', cuentas: {}, pasos: {} };
  return JSON.parse(readFileSync(ARCHIVO_ESTADO, 'utf8'));
}

export function guardarEstado(estado) {
  writeFileSync(ARCHIVO_ESTADO, JSON.stringify(estado, null, 2) + '\n');
  writeFileSync(ARCHIVO_EVIDENCIA, generarEvidencia(estado));
  actualizarReadme(estado);
}

const INICIO = '<!-- EVIDENCIA:INICIO -->';
const FIN = '<!-- EVIDENCIA:FIN -->';

/** Reescribe la tabla de evidencia del README (entre marcadores) con las firmas reales. */
function actualizarReadme(estado) {
  if (!existsSync(ARCHIVO_README) || !estado.mint) return;
  const filas = [];
  for (const paso of Object.keys(PASOS)) {
    for (const t of estado.pasos?.[paso]?.transacciones ?? []) {
      if (!t.destacada) continue;
      const resultado = t.resultado.startsWith('Rechazada') ? 'Rechazada (el control funcionó)' : 'Confirmada';
      filas.push(`| ${t.destacada} | ${resultado} | [ver en Explorer](${linkTx(t.firma)}) |`);
    }
  }
  if (filas.length === 0) return;
  const readme = readFileSync(ARCHIVO_README, 'utf8');
  const i = readme.indexOf(INICIO);
  const f = readme.indexOf(FIN);
  if (i < 0 || f < i) return;
  const bloque = [
    INICIO,
    `Corrida del ${estado.emitidoEn?.slice(0, 10) ?? ''} · Mint del CDT: [\`${estado.mint}\`](${linkCuenta(estado.mint)})`,
    '',
    '| Evento del ciclo de vida | Resultado | Transacción en devnet |',
    '|---|---|---|',
    ...filas,
    '',
    'Detalle completo (todas las firmas, saldos y cálculos): [evidencia-devnet.md](evidencia-devnet.md).',
    FIN,
  ].join('\n');
  writeFileSync(ARCHIVO_README, readme.slice(0, i) + bloque + readme.slice(f + FIN.length));
}

export function requerirMint(estado) {
  if (!estado.mint) throw new Error('No hay un CDT emitido. Corre primero: npm run emision');
  return estado.mint;
}

/** Abre (o reinicia) el registro de un paso. */
export function iniciarPaso(estado, paso) {
  estado.pasos[paso] = { fecha: new Date().toISOString(), transacciones: [], resultados: {} };
  return estado.pasos[paso];
}

/**
 * Registra una transacción del paso. `destacada` es el texto corto con el que la
 * transacción aparece en la tabla de evidencia del README (si se indica).
 */
export function registrarTx(registro, descripcion, firma, resultado = 'Confirmada', destacada = null) {
  registro.transacciones.push({ descripcion, firma, resultado, ...(destacada ? { destacada } : {}) });
}

function generarEvidencia(estado) {
  const l = [];
  l.push('# Evidencia en devnet');
  l.push('');
  l.push('Registro generado automáticamente por los scripts (`src/estado.js`). Cada firma se puede abrir en Solana Explorer.');
  l.push('Todo ocurrió en **devnet**: los tokens no tienen valor y el emisor es ficticio.');
  l.push('');
  if (!estado.mint) {
    l.push('> **Pendiente:** todavía no se ha corrido el ciclo completo en devnet. Ver README, sección "Cómo correrlo".');
    l.push('');
  }
  if (estado.mint) {
    l.push(`- **Mint del CDT (Token-2022):** [\`${estado.mint}\`](${linkCuenta(estado.mint)})`);
  }
  if (estado.emitidoEn) l.push(`- **Corrida iniciada:** ${estado.emitidoEn}`);
  const roles = Object.entries(estado.cuentas || {});
  if (roles.length) {
    l.push('');
    l.push('| Rol | Billetera | Cuenta de token del CDT |');
    l.push('|---|---|---|');
    for (const [rol, c] of roles) {
      const ata = estado.cuentasToken?.[rol];
      l.push(`| ${rol} | [\`${corto(c)}\`](${linkCuenta(c)}) | ${ata ? `[\`${corto(ata)}\`](${linkCuenta(ata)})` : '—'} |`);
    }
  }
  for (const [paso, tituloPaso] of Object.entries(PASOS)) {
    const reg = estado.pasos?.[paso];
    if (!reg || (reg.transacciones.length === 0 && Object.keys(reg.resultados || {}).length === 0)) continue;
    l.push('');
    l.push(`## ${tituloPaso}`);
    l.push('');
    if (reg.transacciones.length) {
      l.push('| Operación | Resultado | Transacción |');
      l.push('|---|---|---|');
      for (const t of reg.transacciones) {
        l.push(`| ${t.descripcion} | ${t.resultado} | [${corto(t.firma)}](${linkTx(t.firma)}) |`);
      }
    }
    const res = Object.entries(reg.resultados || {});
    if (res.length) {
      l.push('');
      for (const [k, v] of res) l.push(`- **${k}:** ${v}`);
    }
  }
  l.push('');
  return l.join('\n');
}

function corto(s) {
  return `${s.slice(0, 6)}…${s.slice(-6)}`;
}
