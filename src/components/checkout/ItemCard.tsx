"use client";
/**
 * Card do item do pedido.
 * - Mostra preço base (sem taxa) e exemplo de parcela (12x) já COM taxa (Modelo B).
 * - Imagem com Next Image (remotePatterns exigido para i.pinimg.com).
 */
import Image from "next/image";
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
      <div className="size-40 shrink-0 overflow-hidden rounded-2xl border border-emerald-700/40">
        <Image
          width={140}
          height={140}
          src="https://i.pinimg.com/1200x/72/5f/62/725f6211d163e13be203c4b55560bdd8.jpg"
          sizes="(min-width:1024px) 160px, 140px"
          alt="Thumbnail"
          className="block h-full w-full object-cover object-top"
        />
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
              12x de {fmtBRL(p12.perInstallmentCents)}{" "}
              <span className="text-zinc-500">(inclui taxa)</span>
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
