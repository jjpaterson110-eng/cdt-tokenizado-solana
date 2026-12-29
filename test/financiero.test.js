// Pruebas sin red: la matemática del prototipo coincide con la de Token-2022 y con
// el cálculo financiero E.A. del CDT. Correr con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amountToUiAmountForInterestBearingMintWithoutSimulation } from '@solana/spl-token';
import { factorEA, factorToken2022, liquidacionVencimiento, tasaEAImplicita, tasaEnBps, uiToken2022, SEGUNDOS_DIA } from '../src/financiero.js';

test('11 % E.A. base 365 se expresa como 1044 bps continuos en Token-2022', () => {
  assert.equal(tasaEnBps(0.11, 365), 1044);
});

test('la tasa E.A. implícita de 1044 bps queda a menos de 1 pb de la pactada', () => {
  assert.ok(Math.abs(tasaEAImplicita(1044, 365) - 0.11) < 0.0001);
});

test('uiToken2022 replica la función oficial de @solana/spl-token', () => {
  const monto = 1_000_000_000n; // 10.000.000,00 COP con 2 decimales
  for (const segundos of [0, 60, 3_600, 90 * SEGUNDOS_DIA, 180 * SEGUNDOS_DIA]) {
    const oficial = Number(amountToUiAmountForInterestBearingMintWithoutSimulation(monto, 2, segundos, 0, 0, 1044, 1044));
    assert.equal(uiToken2022(monto, 2, 1044, segundos), oficial);
  }
});

test('a 180 días Token-2022 y el cálculo E.A. difieren menos de 0,01 % del nominal', () => {
  const nominal = 10_000_000;
  const t2022 = nominal * factorToken2022(1044, 180 * SEGUNDOS_DIA);
  const ea = nominal * factorEA(0.11, 180, 365);
  assert.ok(Math.abs(t2022 - ea) / nominal < 0.0001, `diferencia ${t2022 - ea}`);
});

test('liquidación al vencimiento: capital + intereses', () => {
  const l = liquidacionVencimiento(10_000_000, 0.11, 180, 365);
  assert.equal(l.capital, 10_000_000);
  assert.equal(l.total, Math.round(10_000_000 * 1.11 ** (180 / 365) * 100) / 100);
  assert.ok(Math.abs(l.capital + l.intereses - l.total) < 0.005);
  assert.ok(l.intereses > 520_000 && l.intereses < 530_000);
});

test('con 0 segundos no hay interés (el saldo no cambia)', () => {
  assert.equal(uiToken2022(123_456n, 2, 1044, 0), 1234.56);
});
