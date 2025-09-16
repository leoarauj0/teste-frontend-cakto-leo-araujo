/**
 * @file Tipos de domínio do checkout.
 *
 * Notas de unidade:
 * - Use sempre centavos (inteiros) para valores monetários no fluxo.
 * - Este arquivo define `ProductCents` (preferido) e mantém `Product` (reais) por compat.
 */

export type PaymentMethod = "pix" | "card";

/** Representa valores monetários em centavos (inteiros). */
export type Cents = number;

/**
 * Produto (em reais). Mantido por compatibilidade com fontes externas (CMS/API).
 * Prefira `ProductCents` dentro do app.
 */
export interface Product {
  id: number;
  name: string;
  /** Preço "de" em reais (ex.: 497.00). */
  originalPrice: number;
  /** Preço atual em reais (ex.: 297.00). */
  currentPrice: number;
  producer: string;
  format: "digital";
  deliveryTime: string;
}

/** Produto com preços em centavos (preferido para cálculos internos). */
export interface ProductCents {
  id: number;
  name: string;
  /** Preço "de" em centavos (ex.: 49700). */
  originalPriceCents: Cents;
  /** Preço atual em centavos (ex.: 29700). */
  currentPriceCents: Cents;
  producer: string;
  format: "digital";
  deliveryTime: string;
}

/**
 * Opção de parcelamento (Modelo B — taxa repassada ao COMPRADOR).
 * - `totalCents`: total pago pelo comprador (produto + taxa) para N parcelas.
 * - `perInstallmentCents`: valor de cada parcela (floor(total/N)).
 * - `netToProducerCents`: repasse ao produtor (preço base do produto).
 */
export interface Installment {
  /** Número de parcelas (1..12). */
  n: number;
  /** Percentual de taxa (0..1). Ex.: 0.0699 = 6,99%. */
  feePct: number;
  /** Valor da taxa em centavos para este N (arredondado). */
  feeAmountCents: Cents;
  /** Valor da parcela exibida ao comprador (já inclui taxa). */
  perInstallmentCents: Cents;
  /** Total pago pelo comprador (produto + taxa) para este N. */
  totalCents: Cents;
  /** Repasse ao produtor (produto), sem taxa. */
  netToProducerCents: Cents;
}

/**
 * Resumo financeiro atual (Modelo B — taxa no COMPRADOR).
 *
 * Convenções:
 * - `grossCents`: total que o comprador paga neste método (cartão: produto+taxa; PIX: produto).
 * - `feeCents`: taxa do pagamento (0 no PIX).
 * - `netCents`: quanto o produtor recebe (produto, sem taxa).
 * - `economyWithPixCents`: quanto economizaria pagando PIX (igual à taxa do cartão).
 */
export interface Summary {
  method: PaymentMethod;
  /** Total pago pelo comprador (cartão: produto+taxa; PIX: produto). */
  grossCents: Cents;
  /** Taxa cobrada no pagamento (0 no PIX). */
  feeCents: Cents;
  /** Repasse ao produtor (valor do produto). */
  netCents: Cents;
  /** Economia ao escolher PIX (0%): normalmente igual a `feeCents` quando cartão. */
  economyWithPixCents: Cents;
  /** Parcela selecionada (presente quando método = cartão). */
  installment?: Installment;
}
