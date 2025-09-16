"use client";
/**
 * @file Resumo dinâmico da coluna direita (Modelo B — taxa no COMPRADOR).
 *
 * Deriva o resumo a partir do estado global (método e parcelas) e do preço base
 * do produto (grossCents). Exibe: valor do produto, taxa do pagamento, total com taxa
 * (o que o comprador paga) e quanto o produtor recebe (valor base).
 *
 * Performance:
 * - Usa `useMemo` para recalcular apenas quando `grossCents`, `method` ou `parcels` mudam.
 * - Lê apenas `method` e `parcels` do contexto.
 */

import { useMemo } from "react";
import { useCheckoutState } from "./CheckoutContext"; // se não usou a versão com split, pode usar `useCheckout()`
import { buildSummary } from "@/lib/fees";
import { SummaryPanel } from "./Summary";

export function SummaryLiveRight({
  grossCents,
  producer,
  productName,
}: {
  /** Preço base do produto em centavos (sem taxa) */
  grossCents: number;
  /** Nome do produtor (ex.: "João Silva") */
  producer: string;
  /** (Opcional) nome do produto para fins de exibição/logs */
  productName?: string;
}) {
  const { method, parcels } = useCheckoutState();
  // Se seu contexto não tem `useCheckoutState`, troque por:
  // const { state } = useCheckout();
  // const { method, parcels } = state;

  const summary = useMemo(
    () => buildSummary(grossCents, method, parcels),
    [grossCents, method, parcels]
  );

  return (
    <SummaryPanel
      product={{
        name: productName ?? "",
        producer,
        currentPriceCents: grossCents,
      }}
      summary={summary}
    />
  );
}
