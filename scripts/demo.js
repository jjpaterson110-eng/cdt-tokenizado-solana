// Corre el ciclo de vida completo en devnet, paso tras paso.
import { prepararCuentas } from './00-preparar-cuentas.js';
import { emitir } from './01-emision.js';
import { vincular } from './02-vinculacion-kyc.js';
import { suscribir } from './03-suscripcion.js';
import { mercadoSecundario } from './04-mercado-secundario.js';
import { causarIntereses } from './05-causacion-intereses.js';
import { embargar } from './06-embargo.js';
import { vencer } from './07-vencimiento.js';
import { ejecutarSiEsPrincipal } from '../src/contexto.js';

export async function demo() {
  await prepararCuentas();
  await emitir();
  await vincular();
  await suscribir();
  await mercadoSecundario();
  await causarIntereses();
  await embargar();
  await vencer();
  console.log('\nCiclo completo. Firmas y links en evidencia-devnet.md');
}

ejecutarSiEsPrincipal(import.meta.url, demo);
