// Paso 4: mercado secundario controlado. Ana vende parte de su CDT a Bruno (ambos con
// KYC): la transferencia pasa y se liquida en un bloque. Ana intenta vender a Carlos
// (sin KYC): la cadena rechaza la operación porque la cuenta destino está congelada.
import { TOKEN_2022_PROGRAM_ID, createTransferCheckedInstruction } from '@solana/spl-token';
import { CDT, OPERACIONES } from '../src/config.js';
import { enviar, enviarEsperandoRechazo } from '../src/red.js';
import { guardarEstado, iniciarPaso, registrarTx } from '../src/estado.js';
import { aUnidades, contexto, ejecutarSiEsPrincipal, resumenCuenta } from '../src/contexto.js';
import { bloqueado, info, linkTx, ok, pesos, titulo } from '../src/formato.js';

export function instruccionTransferencia(ctx, origen, destino, pesosNominales, autoridad = origen) {
  return createTransferCheckedInstruction(
    ctx.ata(origen),
    ctx.mint,
    ctx.ata(destino),
    ctx.llave(autoridad).publicKey,
    aUnidades(pesosNominales, CDT.decimales),
    CDT.decimales,
    [],
    TOKEN_2022_PROGRAM_ID,
  );
}

export async function mercadoSecundario() {
  titulo('PASO 4 · Mercado secundario controlado');
  const ctx = await contexto();
  const reg = iniciarPaso(ctx.estado, '04-mercado-secundario');
  const emisor = ctx.llave('emisor'); // paga la comisión de red; Ana firma como dueña

  const venta = OPERACIONES.ventaSecundarioAnaABruno;
  const firma = await enviar([instruccionTransferencia(ctx, 'inversionista-ana', 'inversionista-bruno', venta)], [emisor, ctx.llave('inversionista-ana')]);
  registrarTx(reg, `Ana transfiere ${pesos(venta)} nominales a Bruno (ambos con KYC)`, firma, 'Confirmada', `4. Mercado secundario: Ana -> Bruno ${pesos(venta)}`);
  ok(`Ana -> Bruno ${pesos(venta)}: liquidada en la cadena`);
  info(linkTx(firma));

  const intento = OPERACIONES.intentoVentaACarlos;
  const rechazo = await enviarEsperandoRechazo(
    [instruccionTransferencia(ctx, 'inversionista-ana', 'inversionista-carlos', intento)],
    [emisor, ctx.llave('inversionista-ana')],
  );
  registrarTx(reg, `Ana intenta transferir ${pesos(intento)} a Carlos (sin KYC)`, rechazo.firma, `Rechazada en la cadena: ${rechazo.motivo}`, '4. Control: Ana -> Carlos (sin KYC)');
  bloqueado(`Ana -> Carlos rechazada: "${rechazo.motivo}"`);
  info(`Prueba: ${linkTx(rechazo.firma)}`);

  const saldos = [];
  for (const rol of ['inversionista-ana', 'inversionista-bruno', 'inversionista-carlos']) saldos.push(await resumenCuenta(ctx, rol, CDT.decimales));
  console.table(saldos);
  reg.resultados = {
    'Ana -> Bruno': `${pesos(venta)} liquidados en un solo bloque`,
    'Ana -> Carlos (sin KYC)': `rechazada: "${rechazo.motivo}"`,
    'Saldos nominales': saldos.map((s) => `${s.rol}: ${pesos(s.saldoNominalCOP)}`).join('; '),
  };
  guardarEstado(ctx.estado);
}

ejecutarSiEsPrincipal(import.meta.url, mercadoSecundario);
