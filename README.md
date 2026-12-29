# CDT tokenizado en Solana

Este es un prototipo de un CDT convertido en token, con los controles que un banco necesita para emitirlo. No usé un programa propio en la cadena: todo sale de las extensiones nativas de Token-2022 de Solana. El emisor, Banco Ejemplo S.A., y los inversionistas son ficticios.

¿Por qué le importaría a un banco? Hoy un CDT casi siempre se queda con quien lo compró hasta el vencimiento, porque venderlo antes es lento y hay pocos compradores. Como token, se vende en segundos entre inversionistas habilitados. Se puede fraccionar: 1 token es 1 peso de valor nominal. El título queda liquidado apenas se confirma la transacción. Y cada traspaso, embargo y redención queda en un registro que el auditor puede revisar. El caso de negocio está en [este memo](https://github.com/jjpaterson110-eng/estrategia-activos-digitales/tree/main/tokenizacion-cdt-bonos).

## Cómo cumple las reglas

- Solo clientes vinculados pueden tener el título → toda cuenta nace congelada y el emisor solo descongela a quien aprobó el KYC.
- Embargo de un titular → se congela su cuenta y no puede vender.
- Entrega por orden judicial sin la firma del titular → un delegado permanente mueve el saldo a una cuenta de depósitos judiciales.
- Rentabilidad pactada → la extensión de interés muestra el saldo con intereses causados.
- Condiciones del título (emisor, tasa, plazo, valor nominal) → viven en los metadatos del propio token y cualquiera las puede leer.

## El ciclo completo

1. Emisión: se crea el CDT con sus extensiones y condiciones.
2. KYC: Ana, Bruno y Carlos abren cuenta; solo se habilitan los aprobados.
3. Suscripción: Ana compra 10.000.000 al 11 % E.A. a 180 días.
4. Mercado secundario: Ana le vende 4.000.000 a Bruno. La venta a Carlos, que no tiene KYC, la rechaza la red.
5. Intereses: el saldo con intereses en la cadena se compara con el cálculo financiero.
6. Embargo: se congela la cuenta de Bruno y su saldo se traslada por orden judicial.
7. Vencimiento: se queman los tokens y se calcula el pago en pesos, que va por fuera de la cadena.

Sobre los 10.000.000, el interés al vencimiento es 528.125,62. Token-2022 capitaliza en forma continua y un CDT se pacta en tasa efectiva anual, así que convertí la tasa a 1.044 puntos básicos. Con eso la cadena da 148,58 pesos menos que el cálculo financiero. El paso 5 muestra esa diferencia en vez de esconderla.

## Evidencia en devnet

Los intentos que deben fallar se mandan a la cadena a propósito, para que el rechazo quede como prueba.

<!-- EVIDENCIA:INICIO -->
*Pendiente de la primera corrida en devnet.* Al ejecutar `npm run demo`, esta tabla se reemplaza automáticamente con los links a Solana Explorer, y [evidencia-devnet.md](evidencia-devnet.md) guarda el detalle completo.
<!-- EVIDENCIA:FIN -->

El código y las pruebas de la matemática están listos, pero todavía no lo he corrido en devnet: el faucet automático está cerrado y hay que pedir el SOL de prueba a mano.

## Cómo correrlo

Necesitas Node.js 20 o superior. Pide SOL de devnet en [faucet.solana.com](https://faucet.solana.com) para la dirección del emisor, que la demo imprime si no tiene saldo.

```bash
npm install
npm run demo   # los 7 pasos seguidos en devnet
npm test       # pruebas de la matemática financiera, sin red
```

Los scripts se niegan a correr si la red no es devnet. Cada paso también tiene su comando (`npm run emision` hasta `npm run vencimiento`).

## Lo que le falta para ser real

- Custodia regulada de las llaves del emisor y del agente de cumplimiento.
- Integración con deceval.
- Una auditoría de seguridad.
- El interés es de visualización: no crea tokens nuevos, solo calcula cuánto mostrar. El derecho lo define el contrato del CDT.
- El pago en pesos, tanto en la venta como al vencimiento, va por fuera de la cadena.
- El KYC es una lista local de prueba.

Nada de esto es asesoría legal. Una emisión real necesita su propio análisis jurídico.

---

Juan José Giraldo Aristizabal · Finanzas, EAFIT · [LinkedIn](https://www.linkedin.com/in/juan-jos%C3%A9-giraldo-aristizabal-8a795b229)
Construido con Node.js y Token-2022, y con ayuda de agentes de IA (Claude Code). El diseño del título y los criterios financieros salen de mi investigación.
