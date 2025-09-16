/**
 * @file API mock de checkout (Pages Router).
 *
 * Modelo financeiro:
 * - Projeto usa **Modelo B (taxa no COMPRADOR)** implementado no frontend (lib/fees.ts).
 * - Esta rota é propositalmente simples: apenas valida o básico e retorna um ID de pedido.
 *
 * Notas:
 * - Método permitido: POST
 * - Resposta: sempre JSON
 * - Latência simulada para UX de loading
 */

import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    // mantém simples, mas correto para REST
    res.setHeader("Allow", "POST");
    return res
      .status(405)
      .setHeader("Content-Type", "application/json")
      .json({ message: "Method Not Allowed" });
  }

  try {
    const { email, cpf, productId, method, parcels } = req.body || {};

    // validação mínima (mantém a rota enxuta)
    const hasEmail = typeof email === "string" && email.includes("@");
    const hasCpf =
      typeof cpf === "string" && cpf.replace(/\D+/g, "").length === 11;
    const hasProduct = typeof productId === "number";
    const hasMethod = method === "pix" || method === "card";
    const hasParcels =
      method === "pix"
        ? true
        : typeof parcels === "number" && parcels >= 1 && parcels <= 12;

    if (!hasEmail || !hasCpf || !hasProduct || !hasMethod || !hasParcels) {
      return res
        .status(400)
        .setHeader("Content-Type", "application/json")
        .json({ message: "Dados inválidos" });
    }

    // simula latência (UX: spinner no botão)
    await new Promise((r) => setTimeout(r, 800));

    // resposta simples (mantém compat com o frontend atual)
    return res
      .status(200)
      .setHeader("Content-Type", "application/json")
      .json({
        paymentIntentId: "pedido_" + Math.random().toString(36).slice(2),
      });
  } catch {
    return res
      .status(500)
      .setHeader("Content-Type", "application/json")
      .json({ message: "Erro inesperado" });
  }
}
