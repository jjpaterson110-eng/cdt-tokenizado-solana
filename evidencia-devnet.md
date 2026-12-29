# Evidencia en devnet

Registro generado automáticamente por los scripts (`src/estado.js`). Cada firma se puede abrir en Solana Explorer.
Todo ocurrió en **devnet**: los tokens no tienen valor y el emisor es ficticio.

- **Mint del CDT (Token-2022):** [`675dGoYchS1cEZtNQbpTdCyGcFiU9LEe42GnzK6YeHGt`](https://explorer.solana.com/address/675dGoYchS1cEZtNQbpTdCyGcFiU9LEe42GnzK6YeHGt?cluster=devnet)
- **Corrida iniciada:** 2026-12-29T23:05:38.169Z

| Rol | Billetera | Cuenta de token del CDT |
|---|---|---|
| emisor | [`9U9u95…5Q38Av`](https://explorer.solana.com/address/9U9u95HmLzW13urQ2ebxZQfWiuZmQAVaaFSy7d5Q38Av?cluster=devnet) | — |
| agente-cumplimiento | [`FHYQUb…nYB74P`](https://explorer.solana.com/address/FHYQUb1qFhhpukVx5rdmtZiRorCD8gGzowd8tUnYB74P?cluster=devnet) | — |
| inversionista-ana | [`BG1d1y…9B8bvz`](https://explorer.solana.com/address/BG1d1yN1pWCRooh4w9J7gEJvcwCevFzymkjari9B8bvz?cluster=devnet) | [`7sJZ35…jJT3F5`](https://explorer.solana.com/address/7sJZ35AXwu1AE5tMVKJEHWigt614K21GsDZe3yjJT3F5?cluster=devnet) |
| inversionista-bruno | [`CMpuT8…tq3rZF`](https://explorer.solana.com/address/CMpuT8uM7yNiVx8PPw5wxFNqbbpYi2boZWfkoStq3rZF?cluster=devnet) | [`HzcQyF…PV8pZD`](https://explorer.solana.com/address/HzcQyFPebfY5xMrDufdHUpjcfiqBcsfqTMc7MKPV8pZD?cluster=devnet) |
| inversionista-carlos | [`42XAdP…R2d47q`](https://explorer.solana.com/address/42XAdPSB6jaaDtt8JGFJ7DPBz2S3y7uF8CLuzBR2d47q?cluster=devnet) | [`2iGrc1…1X7jvg`](https://explorer.solana.com/address/2iGrc17eiDscL63ce2P3PyGnuUccsx5eJyaoUB1X7jvg?cluster=devnet) |
| deposito-judicial | [`DZZcYB…L2BeNT`](https://explorer.solana.com/address/DZZcYBukCnXBPU3Aib5HSxS4byJsap78LkKcWEL2BeNT?cluster=devnet) | [`xx9tkd…WBJKP8`](https://explorer.solana.com/address/xx9tkdpxJf1rn71NRhb8iZpWBRr1r9yhJWre1WBJKP8?cluster=devnet) |

## 1. Emisión del CDT (mint Token-2022 con extensiones)

| Operación | Resultado | Transacción |
|---|---|---|
| Crear mint con InterestBearing, MetadataPointer, DefaultAccountState=Frozen, PermanentDelegate y TokenMetadata | Confirmada | [4441G9…CBQz9Z](https://explorer.solana.com/tx/4441G98maQgauqyigVq6cH73873rW7yFqyibpPkTpXG423qksPPV32qEw7rMg1j13XqUwdGoHGipmKzNrXCBQz9Z?cluster=devnet) |
| Escribir condiciones del título en TokenMetadata (emisor, tipo_titulo, isin, tasa_ea, base_dias, plazo_dias) | Confirmada | [47RBKV…aAmW8A](https://explorer.solana.com/tx/47RBKVgmPmF3swM2SRK9eg37zzreDwaKki5RS96ktjjH4WdnPUQfgNv5weau186zQJHW5HbXkZPWHJAFu6aAmW8A?cluster=devnet) |
| Escribir condiciones del título en TokenMetadata (fecha_emision, fecha_vencimiento, valor_nominal, unidad, pago, aviso) | Confirmada | [5B8ZNJ…nvxF5V](https://explorer.solana.com/tx/5B8ZNJMNUEGa35sgN674g9pLuvRyUD5d3PB6G2n6B52gdwmCGinnCTTd5vtTXTDP5Lcdz7VNruH3xRXByHnvxF5V?cluster=devnet) |

- **Tasa pactada:** 11,00 % E.A. (base 365) -> 1044 bps continuos en Token-2022
- **Extensiones verificadas en la cadena:** MetadataPointer, InterestBearingConfig, DefaultAccountState, PermanentDelegate, TokenMetadata
- **Estado por defecto de cuentas nuevas:** Frozen
- **Autoridad de congelamiento y delegado permanente:** agente-cumplimiento (FHYQUb1qFhhpukVx5rdmtZiRorCD8gGzowd8tUnYB74P)
- **Condiciones del título:** 12 campos en TokenMetadata; emisión 2026-12-29, vencimiento 2027-06-27
- **Valor nominal de la emisión:** $ 10.000.000,00

## 2. Vinculación / KYC

| Operación | Resultado | Transacción |
|---|---|---|
| Ana Ejemplo (ficticia) abre su cuenta del CDT | Confirmada | [3tH6Mt…xsPm3o](https://explorer.solana.com/tx/3tH6MtiJu43TwuXHmbuUpBQY2Z7Dy7XHQBnW4LXLZ1hWd8qmfu3KaosoJvfAUaF8Tz9WRrDB3NdfMv8ARWxsPm3o?cluster=devnet) |
| KYC aprobado: el agente descongela la cuenta de Ana Ejemplo (ficticia) | Confirmada | [4r5L3W…LVSaYU](https://explorer.solana.com/tx/4r5L3W465o6D97JmhCkFjnoyALz1EJkvypvZXf95VJRqK79wH6AGEmR5fTyYPXyjbfG8ucwrqHiJA4cY4NLVSaYU?cluster=devnet) |
| Bruno Ejemplo (ficticio) abre su cuenta del CDT | Confirmada | [3RuL9Q…R5anHo](https://explorer.solana.com/tx/3RuL9QKo7YmevMWFqW5t9169KD9Zr8PETFcNvHtVrYc268uT7mEVDekK9gJH6oti3M2vkRrNgqFHr8fmCVR5anHo?cluster=devnet) |
| KYC aprobado: el agente descongela la cuenta de Bruno Ejemplo (ficticio) | Confirmada | [2PiDzr…A3BVyQ](https://explorer.solana.com/tx/2PiDzrD5F2xxP4G7it44TXydv3TaDk4F9PY4ViRfMpDJRtbTEeV3CB5xGE2YjY727u3h5CDzYyo5nUSYwmA3BVyQ?cluster=devnet) |
| Carlos Ejemplo (ficticio) abre su cuenta del CDT | Confirmada | [2u6UxN…tnJkLT](https://explorer.solana.com/tx/2u6UxNfJ7xU86usJPTuGcGkRQZjVt98TJdrtcPpKznMgYdyF5zUPaAKb8hG1yK1pGRwt5PsR6Q8Wymp6jntnJkLT?cluster=devnet) |

- **Ana Ejemplo (ficticia):** KYC aprobado; nació congelada = true; congelada ahora = false
- **Bruno Ejemplo (ficticio):** KYC aprobado; nació congelada = true; congelada ahora = false
- **Carlos Ejemplo (ficticio):** KYC pendiente; nació congelada = true; congelada ahora = true

## 3. Suscripción

| Operación | Resultado | Transacción |
|---|---|---|
| Suscripción: se acuñan $ 10.000.000,00 nominales a Ana | Confirmada | [2mCKQQ…wABC7y](https://explorer.solana.com/tx/2mCKQQv7NPXv5nX92bXu6uPeZw2oUNRNzwB3DstD5uidfE2F3jWg5SNvyUDiuxdLjWF7C7b9CBrkecfsfuwABC7y?cluster=devnet) |
| Intento de colocar 1.000.000 nominales a Carlos (sin KYC) | Rechazada en la cadena: Error: Account is frozen | [3RjjXa…sYqaS9](https://explorer.solana.com/tx/3RjjXaeW8ZtMTHocWNWrtwNLqgCYzcXxzFwAwFuYoszKzhLsn1tHvqtZzPPorM5ERAvzNvf896eYbogFcKsYqaS9?cluster=devnet) |

- **Colocado a Ana (KYC aprobado):** $ 10.000.000,00
- **Colocación a Carlos (sin KYC):** rechazada por la cadena: "Error: Account is frozen"
- **Suministro en circulación:** $ 10.000.000,00

## 4. Mercado secundario controlado

| Operación | Resultado | Transacción |
|---|---|---|
| Ana transfiere $ 4.000.000,00 nominales a Bruno (ambos con KYC) | Confirmada | [3gkT7D…AduixC](https://explorer.solana.com/tx/3gkT7Dn15yC9qiFawUyvBVowKNHUG7BLrbA4buQWREFtMWvsZt7c5K44ZLuvuUvagfCmMXj2EsoEemXaErAduixC?cluster=devnet) |
| Ana intenta transferir $ 1.000.000,00 a Carlos (sin KYC) | Rechazada en la cadena: Error: Account is frozen | [56i2AK…sEuWzQ](https://explorer.solana.com/tx/56i2AKRjesMPmiHrLFm3UiuWfh8Q8WwRXYkyGShgWhoaKjSWqYEj9GUjQiWNhn3o62SvnwMZE9nzBV5kJNsEuWzQ?cluster=devnet) |

- **Ana -> Bruno:** $ 4.000.000,00 liquidados en un solo bloque
- **Ana -> Carlos (sin KYC):** rechazada: "Error: Account is frozen"
- **Saldos nominales:** inversionista-ana: $ 6.000.000,00; inversionista-bruno: $ 4.000.000,00; inversionista-carlos: $ 0,00

## 5. Causación de intereses


- **Segundos desde la emisión (reloj de la cadena):** 14
- **Valor con intereses según la cadena (AmountToUiAmount):** $ 10.000.000,46
- **Esperado con la fórmula de Token-2022:** $ 10.000.000,46
- **Esperado financiero E.A.:** $ 10.000.000,46 (diferencia -0.0033 COP)
- **Suministro en unidades antes / después:** 1000000000 / 1000000000 (sin tokens nuevos)
- **Proyección a 180 días sobre $ 10.000.000,00:** Token-2022 $ 10.527.977,04 vs E.A. $ 10.528.125,62

## 6. Orden judicial / embargo

| Operación | Resultado | Transacción |
|---|---|---|
| Orden de embargo: el agente congela la cuenta de Bruno | Confirmada | [4j2mZd…Zw5z3K](https://explorer.solana.com/tx/4j2mZddS5bPCjHzR8CW4fGe3YTybyKwB8NJaKDLn8y4sPyNyQMkdEjrinnHg5sub8RmQUYASD6YZ2RhfKwZw5z3K?cluster=devnet) |
| Bruno (embargado) intenta transferir $ 1.000.000,00 a Ana | Rechazada en la cadena: Error: Account is frozen | [5a7Xj6…WF2zzo](https://explorer.solana.com/tx/5a7Xj6GLTtP674oWpNUxFp5VMVdmGUVkvSH6kJ4C9iBbJ7BjYz17QKsgvyrMwUBggHfBqSc7jbpvan3K6EWF2zzo?cluster=devnet) |
| Se abre y habilita la cuenta de depósitos judiciales | Confirmada | [ZrJygQ…HnVECC](https://explorer.solana.com/tx/ZrJygQDPzEBst2D5UHcWYUs4LbdnRM26yUk6765qNGPpJhEpQJjR7snN8fx3P69qnYA1NXZYWtU8GUFRFHnVECC?cluster=devnet) |
| Entrega por orden judicial: el delegado permanente traslada $ 4.000.000,00 de Bruno a depósitos judiciales (thaw + transfer + freeze atómicos, sin firma de Bruno) | Confirmada | [5Vw37X…Bx1EmG](https://explorer.solana.com/tx/5Vw37XNVu3DmokFcdsCm8EozvhCiJUVmFbftAKiXDHnN6KuBJF9xuvuxwnQf8bZz3tFWabmjiDcYEckVJdBx1EmG?cluster=devnet) |

- **Bruno embargado intenta vender:** rechazada: "Error: Account is frozen"
- **Traslado por delegado permanente:** $ 4.000.000,00 a depósitos judiciales, sin firma de Bruno, en una sola transacción
- **Saldos nominales:** inversionista-ana: $ 6.000.000,00 (congelada = false); inversionista-bruno: $ 0,00 (congelada = true); deposito-judicial: $ 4.000.000,00 (congelada = false)

## 7. Vencimiento y redención

| Operación | Resultado | Transacción |
|---|---|---|
| Redención: el delegado permanente quema $ 6.000.000,00 nominales de inversionista-ana | Confirmada | [2gzXQr…P5azCT](https://explorer.solana.com/tx/2gzXQryagHqf7o7AvpekTT4mGmkJp1D7RmKHhCicwRFRxU2G1Z1eq4prpJ1APaQazD4ZJ7qdNmE5JzwzDnP5azCT?cluster=devnet) |
| Redención: el delegado permanente quema $ 4.000.000,00 nominales de deposito-judicial | Confirmada | [2J11wF…WvtSaX](https://explorer.solana.com/tx/2J11wFQLGYDp5Z36tnwNrgm9sYcpb8cjtdjAb85Hi2t6oYmoB5Yakseaj9gXzTXCq8cXAkrBBA9w1X4FKoWvtSaX?cluster=devnet) |

- **Suministro tras la redención:** 0
- **Pago a inversionista-ana:** capital $ 6.000.000,00 + intereses $ 316.875,37 = $ 6.316.875,37
- **Pago a deposito-judicial:** capital $ 4.000.000,00 + intereses $ 211.250,25 = $ 4.211.250,25
- **Total a pagar fuera de la cadena:** $ 10.528.125,62 (al 2027-06-27, antes de impuestos y retenciones)
