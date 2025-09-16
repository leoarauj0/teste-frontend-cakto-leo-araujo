"use client";
/**
 * @file Painel de resumo — Modelo B (taxa repassada ao COMPRADOR).
 *
 * - Valor do produto: preço base (sem taxa)
 * - Taxa do pagamento: taxa calculada sobre o preço base
 * - Total com taxa: o que o comprador paga (produto + taxa) — no PIX é igual ao preço base
 * - Produtor recebe: preço base (sem desconto), pois a taxa é do comprador
 */
import { fmtBRL } from "@/lib/currency";
import type { Summary } from "@/lib/types";

export function SummaryPanel({
  product,
  summary,
}: {
  product: { name: string; producer: string; currentPriceCents: number };
  summary: Summary;
}) {
  const isCard = summary.method === "card";

  return (
    <>
      <h2 className="text-base font-semibold">Resumo do Pedido</h2>

      <ul className="mt-2 space-y-2 text-sm">
        <li className="flex items-center justify-between">
          <span className="text-zinc-400">Valor do produto</span>
          <span className="font-medium">
            {fmtBRL(product.currentPriceCents)}
          </span>
        </li>

        <li className="flex items-center justify-between">
          <span className="text-zinc-400">
            {isCard
              ? "Taxa do pagamento (cartão)"
              : "Taxa do pagamento (PIX 0%)"}
          </span>
          <span className="font-medium">{fmtBRL(summary.feeCents)}</span>
        </li>

        {/* divisória */}
        <li className="my-2 border-t border-zinc-800" />

        <li className="flex items-center justify-between">
          <span className="font-semibold">Total com taxa</span>
          <span className="font-semibold">{fmtBRL(summary.grossCents)}</span>
        </li>

        {/* divisória */}
        <li className="my-2 border-t border-zinc-800" />

        <li className="flex items-center justify-between">
          <span className="text-zinc-400">{product.producer} recebe</span>
          <span className="font-semibold text-emerald-400">
            {fmtBRL(summary.netCents)}
          </span>
        </li>

        {/* economia só faz sentido quando cartão está ativo */}
        {isCard && summary.economyWithPixCents > 0 && (
          <li className="pt-1 text-xs text-emerald-400">
            Você economiza {fmtBRL(summary.economyWithPixCents)} pagando no PIX
            (0%).
          </li>
        )}

        {/* opcional: exibir info da parcela escolhida */}
        {isCard && summary.installment && (
          <li className="text-xs text-zinc-500">
            {summary.installment.n}x de{" "}
            {fmtBRL(summary.installment.perInstallmentCents)} (total{" "}
            {fmtBRL(summary.installment.totalCents)})
          </li>
        )}
      </ul>
    </>
  );
}
