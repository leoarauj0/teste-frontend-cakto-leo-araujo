/**
 * @file Fonte de dados do produto.
 *
 * Política:
 * - O app inteiro trabalha em **centavos** para evitar erro de ponto flutuante.
 * - Este módulo converte o payload “cru” (em reais) para `ProductCents`.
 */

import { toCents } from "./currency";
import type { ProductCents } from "./types";

type RawProduct = {
  id: number;
  name: string;
  originalPrice: number; // em reais
  currentPrice: number; // em reais
  producer: string;
  format: "digital";
  deliveryTime: string;
};

const productRaw: RawProduct = {
  id: 1,
  name: "Curso de Marketing Digital 2025",
  originalPrice: 497.0,
  currentPrice: 297.0,
  producer: "João Silva",
  format: "digital",
  deliveryTime: "imediato",
};

/**
 * Obtém o produto já em centavos (ProductCents).
 * Em produção, este método chamaria uma API ou CMS.
 */
export async function getProduct(): Promise<ProductCents> {
  // (Opcional) simular latência:
  // await new Promise((r) => setTimeout(r, 50));

  const originalPriceCents = toCents(productRaw.originalPrice);
  const currentPriceCents = toCents(productRaw.currentPrice);

  return {
    id: productRaw.id,
    name: productRaw.name,
    originalPriceCents,
    currentPriceCents,
    producer: productRaw.producer,
    format: productRaw.format,
    deliveryTime: productRaw.deliveryTime,
  };
}
