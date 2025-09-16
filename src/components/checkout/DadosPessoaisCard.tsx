"use client";
import { fmtBRL } from "@/lib/currency";
import { calcularParcelas } from "@/lib/fees";

export function ItemCard({
  product,
}: {
  product: {
    name: string;
    producer: string;
    currentPriceCents: number;
    originalPriceCents: number;
  };
}) {
  const p12 = calcularParcelas(product.currentPriceCents, 12).find(
    (p) => p.n === 12
  )!;

  return (
    <div className="flex gap-4">
      {/* thumb simples */}
      <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-800 grid place-items-center text-zinc-300">
        🎓
      </div>

      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              {product.name}
            </h3>
            <p className="text-xs text-zinc-400">
              Acesso digital • Produtor: {product.producer}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs line-through text-zinc-500">
              {fmtBRL(product.originalPriceCents)}
            </div>
            <div className="text-base font-bold text-zinc-100">
              {fmtBRL(product.currentPriceCents)}
            </div>
            <div className="text-xs text-zinc-400">
              12x {fmtBRL(p12.perInstallmentCents)}
            </div>
          </div>
        </div>

        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-zinc-300">
          <li>Formações atualizadas + novos lançamentos</li>
          <li>Projetos práticos para portfólio</li>
          <li>Certificados e comunidade</li>
        </ul>
      </div>
    </div>
  );
}
