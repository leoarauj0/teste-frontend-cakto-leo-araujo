/**
 * @file Lógica de taxas — Modelo B (taxa repassada ao COMPRADOR).
 *
 * Comprador paga: valor do produto + taxa.
 * Produtor recebe: valor do produto (sem desconto de taxa).
 *
 * Regras de cartão:
 * - 1x: 3,99%
 * - 2..12x: 4,99% + 2% por parcela extra (ex.: 12x => 26,99%)
 *
 * Observações:
 * - Tudo calculado em centavos (inteiros).
 * - Taxa: Math.round(gross * feePct).
 * - Valor por parcela exibido: floor(totalComTaxa / n).
 */

import type { Installment, PaymentMethod, Summary } from "./types";

const MAX_PARCELS = 12;
const PCT_CARD_1X = 0.0399;
const PCT_CARD_BASE = 0.0499; // para >= 2x
const PCT_EXTRA_PER_PARCEL = 0.02;
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export function feePctFor(method: PaymentMethod, parcels: number): number {
  if (method === "pix") return 0;
  const n = clamp(parcels, 1, MAX_PARCELS);
  if (n === 1) return PCT_CARD_1X;
  return PCT_CARD_BASE + (n - 1) * PCT_EXTRA_PER_PARCEL;
}

/**
 * Calcula as opções 1..maxParcelas considerando taxa no COMPRADOR.
 * - totalCents: total que o comprador paga (produto + taxa)
 * - netToProducerCents: repasse ao produtor (produto)
 */
export function calcularParcelas(
  grossCents: number,
  maxParcelas = MAX_PARCELS
): Installment[] {
  const out: Installment[] = [];
  const capped = clamp(maxParcelas, 1, MAX_PARCELS);

  for (let n = 1; n <= capped; n++) {
    const feePct = feePctFor("card", n);
    const feeAmountCents = Math.round(grossCents * feePct);

    const totalForBuyerCents = grossCents + feeAmountCents; // comprador paga taxa
    const netToProducerCents = grossCents; // produtor recebe o valor cheio

    const perInstallmentCents = Math.floor(totalForBuyerCents / n);

    out.push({
      n,
      feePct,
      feeAmountCents,
      perInstallmentCents,
      totalCents: totalForBuyerCents,
      netToProducerCents,
    });
  }
  return out;
}

/** Monta o resumo (total com taxa quando cartão; PIX mantém valor base). */
export function buildSummary(
  grossCents: number,
  method: PaymentMethod,
  parcels: number
): Summary {
  const n = clamp(parcels, 1, MAX_PARCELS);
  const feePct = feePctFor(method, n);
  const feeCents = Math.round(grossCents * feePct);

  const totalForBuyerCents =
    method === "card" ? grossCents + feeCents : grossCents; // total pago
  const netCents = grossCents; // produtor recebe o valor do produto

  const summary: Summary = {
    method,
    grossCents: totalForBuyerCents, // aqui "gross" significa total que o comprador paga
    feeCents, // taxa do pagamento (para exibir)
    netCents, // repasse ao produtor
    economyWithPixCents: method === "card" ? feeCents : 0, // economia ao escolher PIX
  };

  if (method === "card") {
    const all = calcularParcelas(grossCents);
    summary.installment = all.find((p) => p.n === n) || all[0];
  } else {
    summary.installment = {
      n: 1,
      feePct: 0,
      feeAmountCents: 0,
      perInstallmentCents: grossCents,
      totalCents: grossCents,
      netToProducerCents: grossCents,
    };
  }
  return summary;
}
