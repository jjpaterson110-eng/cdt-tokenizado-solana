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
Corrida del 2026-12-29 · Mint del CDT: [`675dGoYchS1cEZtNQbpTdCyGcFiU9LEe42GnzK6YeHGt`](https://explorer.solana.com/address/675dGoYchS1cEZtNQbpTdCyGcFiU9LEe42GnzK6YeHGt?cluster=devnet)

| Evento del ciclo de vida | Resultado | Transacción en devnet |
|---|---|---|
| 1. Emisión: mint Token-2022 con sus extensiones | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/4441G98maQgauqyigVq6cH73873rW7yFqyibpPkTpXG423qksPPV32qEw7rMg1j13XqUwdGoHGipmKzNrXCBQz9Z?cluster=devnet) |
| 2. KYC aprobado: thaw de la cuenta de Ana (nació congelada) | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/4r5L3W465o6D97JmhCkFjnoyALz1EJkvypvZXf95VJRqK79wH6AGEmR5fTyYPXyjbfG8ucwrqHiJA4cY4NLVSaYU?cluster=devnet) |
| 3. Suscripción: $ 10.000.000,00 nominales a Ana | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/2mCKQQv7NPXv5nX92bXu6uPeZw2oUNRNzwB3DstD5uidfE2F3jWg5SNvyUDiuxdLjWF7C7b9CBrkecfsfuwABC7y?cluster=devnet) |
| 3. Control: colocar a Carlos (sin KYC) | Rechazada (el control funcionó) | [ver en Explorer](https://explorer.solana.com/tx/3RjjXaeW8ZtMTHocWNWrtwNLqgCYzcXxzFwAwFuYoszKzhLsn1tHvqtZzPPorM5ERAvzNvf896eYbogFcKsYqaS9?cluster=devnet) |
| 4. Mercado secundario: Ana -> Bruno $ 4.000.000,00 | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/3gkT7Dn15yC9qiFawUyvBVowKNHUG7BLrbA4buQWREFtMWvsZt7c5K44ZLuvuUvagfCmMXj2EsoEemXaErAduixC?cluster=devnet) |
| 4. Control: Ana -> Carlos (sin KYC) | Rechazada (el control funcionó) | [ver en Explorer](https://explorer.solana.com/tx/56i2AKRjesMPmiHrLFm3UiuWfh8Q8WwRXYkyGShgWhoaKjSWqYEj9GUjQiWNhn3o62SvnwMZE9nzBV5kJNsEuWzQ?cluster=devnet) |
| 6. Embargo: freeze de la cuenta de Bruno | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/4j2mZddS5bPCjHzR8CW4fGe3YTybyKwB8NJaKDLn8y4sPyNyQMkdEjrinnHg5sub8RmQUYASD6YZ2RhfKwZw5z3K?cluster=devnet) |
| 6. Control: Bruno embargado intenta vender | Rechazada (el control funcionó) | [ver en Explorer](https://explorer.solana.com/tx/5a7Xj6GLTtP674oWpNUxFp5VMVdmGUVkvSH6kJ4C9iBbJ7BjYz17QKsgvyrMwUBggHfBqSc7jbpvan3K6EWF2zzo?cluster=devnet) |
| 6. Orden judicial: el delegado permanente traslada el saldo de Bruno | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/5Vw37XNVu3DmokFcdsCm8EozvhCiJUVmFbftAKiXDHnN6KuBJF9xuvuxwnQf8bZz3tFWabmjiDcYEckVJdBx1EmG?cluster=devnet) |
| 7. Vencimiento: quema de $ 6.000.000,00 de inversionista-ana | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/2gzXQryagHqf7o7AvpekTT4mGmkJp1D7RmKHhCicwRFRxU2G1Z1eq4prpJ1APaQazD4ZJ7qdNmE5JzwzDnP5azCT?cluster=devnet) |
| 7. Vencimiento: quema de $ 4.000.000,00 de deposito-judicial | Confirmada | [ver en Explorer](https://explorer.solana.com/tx/2J11wFQLGYDp5Z36tnwNrgm9sYcpb8cjtdjAb85Hi2t6oYmoB5Yakseaj9gXzTXCq8cXAkrBBA9w1X4FKoWvtSaX?cluster=devnet) |

Detalle completo (todas las firmas, saldos y cálculos): [evidencia-devnet.md](evidencia-devnet.md).
<!-- EVIDENCIA:FIN -->

Lo corrí completo el 29 de diciembre de 2026: los 7 pasos quedaron en la cadena y los 3 controles rechazaron lo que debían rechazar. El pago al vencimiento cuadró con el cálculo financiero: $10.528.125,62 sobre $10.000.000.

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
