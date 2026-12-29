// Paso 1: emisión. Se crea el mint Token-2022 del CDT con cinco extensiones nativas:
//   InterestBearingConfig  -> tasa del CDT (solo afecta la PRESENTACIÓN del saldo)
//   MetadataPointer + TokenMetadata -> condiciones del título dentro del propio mint
//   DefaultAccountState = Frozen    -> toda cuenta nueva nace congelada (KYC previo)
//   PermanentDelegate               -> el agente regulado puede mover o quemar tokens
import { LAMPORTS_PER_SOL, SystemProgram } from '@solana/web3.js';
import {
  AccountState,
  ExtensionType,
  LENGTH_SIZE,
  TOKEN_2022_PROGRAM_ID,
  TYPE_SIZE,
  createInitializeDefaultAccountStateInstruction,
  createInitializeInterestBearingMintInstruction,
  createInitializeMetadataPointerInstruction,
  createInitializeMintInstruction,
  createInitializePermanentDelegateInstruction,
  getDefaultAccountState,
  getExtensionTypes,
  getInterestBearingMintConfigState,
  getMint,
  getMintLen,
  getPermanentDelegate,
  getTokenMetadata,
} from '@solana/spl-token';
import { createInitializeInstruction, createUpdateFieldInstruction, pack } from '@solana/spl-token-metadata';
import { CDT } from '../src/config.js';
import { cargarLlave, crearLlave } from '../src/claves.js';
import { conectarDevnet, enviar } from '../src/red.js';
import { guardarEstado, iniciarPaso, leerEstado, registrarTx } from '../src/estado.js';
import { ejecutarSiEsPrincipal } from '../src/contexto.js';
import { tasaEAImplicita, tasaEnBps } from '../src/financiero.js';
import { info, linkCuenta, ok, pct, pesos, titulo } from '../src/formato.js';

const fechaISO = (d) => d.toISOString().slice(0, 10);

export function terminosDelCdt(fechaEmision = new Date()) {
  const vencimiento = new Date(fechaEmision.getTime() + CDT.plazoDias * 86_400_000);
  return {
    fechaEmision: fechaISO(fechaEmision),
    fechaVencimiento: fechaISO(vencimiento),
    campos: [
      ['emisor', CDT.emisor],
      ['tipo_titulo', 'CDT desmaterializado (prototipo)'],
      ['isin', `${CDT.isin} (ficticio)`],
      ['tasa_ea', pct(CDT.tasaEA, 2)],
      ['base_dias', String(CDT.baseDias)],
      ['plazo_dias', String(CDT.plazoDias)],
      ['fecha_emision', fechaISO(fechaEmision)],
      ['fecha_vencimiento', fechaISO(vencimiento)],
      ['valor_nominal', `${CDT.valorNominalEmision} ${CDT.moneda}`],
      ['unidad', `1 token = 1 ${CDT.moneda} de valor nominal`],
      ['pago', CDT.modalidadPago],
      ['aviso', 'Prototipo en devnet, sin valor ni oferta publica'],
    ],
  };
}

export async function emitir() {
  titulo('PASO 1 · Emisión del CDT como token Token-2022');
  const conexion = await conectarDevnet();
  const emisor = cargarLlave('emisor');
  const agente = cargarLlave('agente-cumplimiento');
  const saldo = await conexion.getBalance(emisor.publicKey);
  if (saldo < 0.02 * LAMPORTS_PER_SOL) {
    throw new Error(
      `El emisor tiene ${saldo / LAMPORTS_PER_SOL} SOL de devnet. Pide SOL en https://faucet.solana.com (red devnet) para ${emisor.publicKey.toBase58()} y vuelve a correr.`,
    );
  }
  const mintKp = crearLlave('mint-cdt', { sobrescribir: true }); // cada emisión es un CDT nuevo
  const mint = mintKp.publicKey;

  const bps = tasaEnBps(CDT.tasaEA, CDT.baseDias);
  const terminos = terminosDelCdt();
  const metadata = {
    mint,
    updateAuthority: emisor.publicKey,
    name: CDT.nombre,
    symbol: CDT.simbolo,
    uri: CDT.uri,
    additionalMetadata: terminos.campos,
  };

  const extensiones = [
    ExtensionType.MetadataPointer,
    ExtensionType.InterestBearingConfig,
    ExtensionType.DefaultAccountState,
    ExtensionType.PermanentDelegate,
  ];
  const espacioMint = getMintLen(extensiones);
  const espacioMetadata = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length;
  // La cuenta se crea con el espacio de las extensiones fijas, pero con renta para
  // todo: el programa de metadatos amplía la cuenta al escribir cada campo.
  const renta = await conexion.getMinimumBalanceForRentExemption(espacioMint + espacioMetadata);

  const estado = leerEstado();
  estado.mint = mint.toBase58();
  estado.emitidoEn = new Date().toISOString();
  estado.cuentas['agente-cumplimiento'] = agente.publicKey.toBase58();
  estado.cuentas.emisor = emisor.publicKey.toBase58();
  estado.cuentasToken = {};
  for (const p of Object.keys(estado.pasos)) if (p !== '00-preparar-cuentas') delete estado.pasos[p];
  const reg = iniciarPaso(estado, '01-emision');

  const firma1 = await enviar(
    [
      SystemProgram.createAccount({
        fromPubkey: emisor.publicKey,
        newAccountPubkey: mint,
        space: espacioMint,
        lamports: renta,
        programId: TOKEN_2022_PROGRAM_ID,
      }),
      createInitializeMetadataPointerInstruction(mint, emisor.publicKey, mint, TOKEN_2022_PROGRAM_ID),
      createInitializeInterestBearingMintInstruction(mint, emisor.publicKey, bps, TOKEN_2022_PROGRAM_ID),
      createInitializeDefaultAccountStateInstruction(mint, AccountState.Frozen, TOKEN_2022_PROGRAM_ID),
      createInitializePermanentDelegateInstruction(mint, agente.publicKey, TOKEN_2022_PROGRAM_ID),
      // mint authority = emisor; freeze authority = agente de cumplimiento
      createInitializeMintInstruction(mint, CDT.decimales, emisor.publicKey, agente.publicKey, TOKEN_2022_PROGRAM_ID),
      createInitializeInstruction({
        programId: TOKEN_2022_PROGRAM_ID,
        metadata: mint,
        updateAuthority: emisor.publicKey,
        mint,
        mintAuthority: emisor.publicKey,
        name: metadata.name,
        symbol: metadata.symbol,
        uri: metadata.uri,
      }),
    ],
    [emisor, mintKp],
  );
  registrarTx(reg, 'Crear mint con InterestBearing, MetadataPointer, DefaultAccountState=Frozen, PermanentDelegate y TokenMetadata', firma1, 'Confirmada', '1. Emisión: mint Token-2022 con sus extensiones');
  ok(`Mint creado: ${mint.toBase58()}`);

  // Condiciones del título como campos adicionales de TokenMetadata (en lotes).
  for (let i = 0; i < terminos.campos.length; i += 6) {
    const lote = terminos.campos.slice(i, i + 6);
    const firma = await enviar(
      lote.map(([field, value]) =>
        createUpdateFieldInstruction({ programId: TOKEN_2022_PROGRAM_ID, metadata: mint, updateAuthority: emisor.publicKey, field, value }),
      ),
      [emisor],
    );
    registrarTx(reg, `Escribir condiciones del título en TokenMetadata (${lote.map((c) => c[0]).join(', ')})`, firma);
  }
  ok('Condiciones del título escritas en TokenMetadata');

  // Verificación: se leen de la cadena las extensiones tal como quedaron.
  const info2022 = await getMint(conexion, mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
  const interes = getInterestBearingMintConfigState(info2022);
  const estadoDefecto = getDefaultAccountState(info2022);
  const delegado = getPermanentDelegate(info2022);
  const md = await getTokenMetadata(conexion, mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
  const nombres = getExtensionTypes(info2022.tlvData).map((t) => ExtensionType[t]);

  info(`Extensiones en la cadena: ${nombres.join(', ')}`);
  info(`Tasa pactada: ${pct(CDT.tasaEA, 2)} E.A. -> ${interes.currentRate} bps continuos en Token-2022 (equivale a ${pct(tasaEAImplicita(interes.currentRate, CDT.baseDias), 4)} E.A.)`);
  info(`Estado por defecto de cuentas nuevas: ${estadoDefecto.state === AccountState.Frozen ? 'CONGELADA' : estadoDefecto.state}`);
  info(`Delegado permanente: ${delegado.delegate.toBase58()} (agente de cumplimiento)`);
  info(`Autoridad de congelamiento: ${info2022.freezeAuthority.toBase58()} (agente de cumplimiento)`);
  info(`Metadatos: ${md.name} (${md.symbol}); ${md.additionalMetadata.length} condiciones`);
  for (const [k, v] of md.additionalMetadata) info(`   - ${k}: ${v}`);
  info(`Suministro inicial: ${info2022.supply} (no se ha colocado nada)`);
  info(`Explorer: ${linkCuenta(mint.toBase58())}`);

  reg.resultados = {
    'Tasa pactada': `${pct(CDT.tasaEA, 2)} E.A. (base ${CDT.baseDias}) -> ${interes.currentRate} bps continuos en Token-2022`,
    'Extensiones verificadas en la cadena': nombres.join(', '),
    'Estado por defecto de cuentas nuevas': 'Frozen',
    'Autoridad de congelamiento y delegado permanente': `agente-cumplimiento (${agente.publicKey.toBase58()})`,
    'Condiciones del título': `${md.additionalMetadata.length} campos en TokenMetadata; emisión ${terminos.fechaEmision}, vencimiento ${terminos.fechaVencimiento}`,
    'Valor nominal de la emisión': pesos(CDT.valorNominalEmision),
  };
  estado.terminos = { fechaEmision: terminos.fechaEmision, fechaVencimiento: terminos.fechaVencimiento, bps };
  guardarEstado(estado);
}

ejecutarSiEsPrincipal(import.meta.url, emitir);
