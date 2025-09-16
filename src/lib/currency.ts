/**
 * @file Utilitários de moeda (BRL) com centavos.
 *
 * Convenções:
 * - Todos os cálculos no app usam **centavos** (inteiros).
 * - `fmtBRL` formata centavos para "R$ 1.234,56".
 * - `toCents` converte reais (number) para centavos (int, arredondado).
 * - `fromCents` converte centavos para reais (number).
 */

const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Converte reais (number) → centavos (int). Evita imprecisão de ponto flutuante. */
export const toCents = (v: number): number => {
  const n = Number.isFinite(v) ? v : 0;
  return Math.round(n * 100);
};

/** Converte centavos (int) → reais (number). */
export const fromCents = (cents: number): number => {
  const n = Number.isFinite(cents) ? cents : 0;
  return n / 100;
};

/** Formata centavos → "R$ 1.234,56". */
export const fmtBRL = (cents: number): string => {
  const n = Number.isFinite(cents) ? cents : 0;
  return BRL.format(n / 100);
};
