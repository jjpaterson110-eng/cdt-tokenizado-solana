// Configuración central del prototipo. Todo corre SOLO en devnet.
import { clusterApiUrl } from '@solana/web3.js';

// Hash génesis de devnet: se verifica contra el nodo antes de firmar cualquier cosa.
export const GENESIS_DEVNET = 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG';
export const RPC_URL = process.env.SOLANA_RPC_URL || clusterApiUrl('devnet'); // https://api.devnet.solana.com
export const EXPLORER = 'https://explorer.solana.com';

// Condiciones financieras del CDT de ejemplo (emisor ficticio).
export const CDT = {
  emisor: 'Banco Ejemplo S.A. (ficticio)',
  nombre: 'CDT Banco Ejemplo 180d',
  simbolo: 'CDTEJ',
  isin: 'COFICTICIO01', // ISIN inventado, sin formato válido a propósito
  tasaEA: 0.11, // 11,00 % efectivo anual
  baseDias: 365, // convención de días para el cálculo financiero del CDT
  plazoDias: 180,
  moneda: 'COP',
  // 1 token = 1 peso de valor nominal; 2 decimales = centavos.
  decimales: 2,
  valorNominalEmision: 10_000_000, // COP suscritos por la primera inversionista
  modalidadPago: 'Capital e intereses al vencimiento',
  uri: 'https://raw.githubusercontent.com/jjpaterson110-eng/cdt-tokenizado-solana/main/metadata/cdt-ejemplo.json',
};

// Operaciones de la demo (en pesos de valor nominal).
export const OPERACIONES = {
  ventaSecundarioAnaABruno: 4_000_000,
  intentoVentaACarlos: 1_000_000,
  intentoBrunoEmbargado: 1_000_000,
};

// Roles que firman. En producción serían entidades y llaves separadas (HSM/custodio).
export const ROLES = [
  'emisor', // autoridad de acuñación, de tasa y de metadatos; paga las comisiones
  'agente-cumplimiento', // autoridad de congelamiento + delegado permanente
  'inversionista-ana',
  'inversionista-bruno',
  'inversionista-carlos',
  'deposito-judicial',
];
