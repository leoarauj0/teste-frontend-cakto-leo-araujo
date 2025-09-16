"use client";
/**
 * @file Checkout.tsx — Formulário principal (itens, dados pessoais e pagamento).
 *
 * Responsabilidades:
 * - Renderiza item comprado, coleta email/CPF, escolhe método (PIX/Cartão) e parcelas.
 * - Validações em tempo real sem bloquear digitação; destaca campos ausentes quando o usuário tenta enviar.
 * - Dispara POST /api/checkout e exibe modal de sucesso.
 *
 * A11Y:
 * - Labels reais, `aria-invalid` conforme erro, overlay didático no botão desabilitado
 *   que direciona o foco ao primeiro campo inválido.
 *
 * Performance:
 * - Cálculos pesados memorizados (`useMemo`), estado compartilhado via `CheckoutProvider`.
 *
 * Regras de negócio:
 * - PIX taxa 0%; Cartão 1x 3,99%; 2..12x 4,99% + 2% por parcela extra (ver `lib/fees.ts`).
 */
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { fmtBRL } from "@/lib/currency";
import { calcularParcelas } from "@/lib/fees";
import { isValidCpf, maskCpf } from "@/lib/cpf";
import { useCheckout } from "./CheckoutContext";
import { ItemCard } from "./ItemCard";
import { CreditCard, Handbag, UserList } from "phosphor-react";
import { Spin } from "antd";
import { Modal } from "../ui/Modal";

interface Props {
  product: {
    name: string;
    producer: string;
    currentPriceCents: number;
    originalPriceCents: number;
  };
}

export function Checkout({ product }: Props) {
  const { state, dispatch } = useCheckout();
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const [openConfirm, setOpenConfirm] = useState(false);

  const emailEmpty = state.email.trim() === "";
  const cpfDigits = state.cpf.replace(/\D+/g, "");
  const cpfEmpty = cpfDigits.length === 0;

  const isPix = state.method === "pix";
  const isCard = state.method === "card";

  const optionBase =
    "flex items-center gap-2 rounded-xl p-3 transition-colors border";
  const optionUnselected = "border-zinc-700 bg-zinc-900 hover:border-zinc-600";
  const optionSelectedPix =
    "border-emerald-600/50 bg-emerald-900/40 ring-1 ring-emerald-500/20";
  const optionSelectedCard =
    "border-blue-500 bg-blue-900 ring-1 ring-zinc-400/20";

  const emailError = useMemo(() => {
    if (!state.email) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.email)
      ? null
      : "Informe um e-mail válido.";
  }, [state.email]);

  const cpfError = useMemo(() => {
    if (state.cpf.replace(/\D+/g, "").length < 11) return null;
    return isValidCpf(state.cpf) ? null : "CPF inválido.";
  }, [state.cpf]);

  const emailInvalidUI = !!emailError || (attempted && emailEmpty);
  const cpfInvalidUI = !!cpfError || (attempted && cpfEmpty);

  const emailHelper = emailInvalidUI
    ? emailEmpty
      ? "Email é obrigatório"
      : emailError
    : null;
  const cpfHelper = cpfInvalidUI
    ? cpfEmpty
      ? "CPF é obrigatório"
      : cpfError
    : null;

  const parcelas = useMemo(
    () => calcularParcelas(product.currentPriceCents, 12),
    [product.currentPriceCents]
  );

  const canSubmit =
    !!state.email &&
    !emailError &&
    state.cpf.replace(/\D+/g, "").length === 11 &&
    !cpfError &&
    !submitting;

  async function onSubmit() {
    if (!canSubmit) return;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: 1,
          email: state.email,
          cpf: state.cpf.replace(/\D+/g, ""),
          method: state.method,
          parcels: state.method === "card" ? state.parcels : 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Falha no checkout");
      setOpenConfirm(true);
      dispatch({ type: "reset" });
    } catch (e: unknown) {
      if (e instanceof Error) {
        alert(e.message || "Erro inesperado.");
      } else {
        alert("Erro inesperado.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmitIntent() {
    // replica o comportamento do seu botão: se não pode, guia para o campo inválido
    if (!canSubmit) {
      setAttempted(true);
      const targetId = emailInvalidUI ? "email" : "cpf";
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus();
      return;
    }
    setSubmitting(true);
    onSubmit();
  }

  useEffect(() => {
    const cb = () => handleSubmitIntent();
    window.addEventListener("checkout:submit", cb);
    return () => window.removeEventListener("checkout:submit", cb);
  }, [canSubmit, emailInvalidUI]);

  return (
    <div className="space-y-4">
      {/* Cabeçalho do produto */}
      <Spin
        fullscreen
        tip="Comprando..."
        spinning={submitting}
        className="text-zinc-400"
      />
      <Card className="bg-zinc-900 text-zinc-100 border-zinc-800">
        <header className="mb-3 flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Handbag size={20} className="text-zinc-400" />
          <h2 className="text-lg font-semibold">Meus itens</h2>
        </header>
        <ItemCard
          product={{
            name: product.name,
            producer: product.producer,
            currentPriceCents: product.currentPriceCents,
            originalPriceCents: product.originalPriceCents,
          }}
        />
      </Card>

      {/* Dados pessoais */}
      <Card className="bg-zinc-900 text-zinc-100 border-zinc-800">
        <header className="mb-3 flex items-center gap-2 border-b border-zinc-800 ">
          <UserList size={18} className="text-zinc-400 mt-[-0.8rem]" />
          <h2 className="mb-3 text-sm font-semibold">Dados pessoais</h2>
        </header>

        <Field label="Email" htmlFor="email" error={emailHelper}>
          <input
            id="email"
            type="email"
            inputMode="email"
            className={`w-full rounded-xl px-3 py-2 bg-zinc-900 text-zinc-100 placeholder-zinc-500 outline-none
      border ${
        emailInvalidUI
          ? "border-red-500 focus:ring-2 focus:ring-red-500"
          : "border-zinc-700 focus:ring-2 focus:ring-zinc-400"
      }`}
            value={state.email}
            onChange={(e) => {
              if (attempted) setAttempted(false);
              dispatch({ type: "email", value: e.target.value });
            }}
            aria-invalid={!!emailInvalidUI}
          />
        </Field>

        <Field label="CPF" htmlFor="cpf" error={cpfHelper}>
          <input
            id="cpf"
            inputMode="numeric"
            autoComplete="off"
            className={`w-full rounded-xl px-3 py-2 bg-zinc-900 text-zinc-100 placeholder-zinc-500 outline-none
      border ${
        cpfInvalidUI
          ? "border-red-500 focus:ring-2 focus:ring-red-500"
          : "border-zinc-700 focus:ring-2 focus:ring-zinc-400"
      }`}
            value={state.cpf}
            onChange={(e) => {
              if (attempted) setAttempted(false);
              dispatch({ type: "cpf", value: maskCpf(e.target.value) });
            }}
            placeholder="000.000.000-00"
            aria-invalid={!!cpfInvalidUI}
          />
        </Field>
      </Card>

      {/* Pagamento */}
      <Card className="bg-zinc-900 text-zinc-100 border-zinc-800">
        <fieldset className="mb-3">
          <legend className="mb-3 w-full flex items-center gap-2 border-b border-zinc-800 ">
            <CreditCard size={18} className="text-zinc-400 mt-[-0.8rem]" />
            <h2 className="mb-3 text-sm font-semibold">Pagamento</h2>
          </legend>

          <div
            className={`${optionBase} ${
              isPix ? optionSelectedPix : optionUnselected
            } mb-3`}
          >
            <input
              id="pix"
              type="radio"
              name="method"
              checked={isPix}
              onChange={() => dispatch({ type: "method", value: "pix" })}
              className="h-5 w-5 accent-emerald-500"
            />
            <label htmlFor="pix" className="flex-1 text-sm">
              <span className="font-medium">PIX</span>{" "}
              <span
                className={
                  isPix ? "ml-1 text-emerald-400" : "ml-1 text-zinc-400"
                }
              >
                (Taxa 0% 🔥)
              </span>
            </label>
          </div>

          <div
            className={`${optionBase} ${
              isCard ? optionSelectedCard : optionUnselected
            }`}
          >
            <input
              id="card"
              type="radio"
              name="method"
              checked={isCard}
              onChange={() => dispatch({ type: "method", value: "card" })}
              className="h-5 w-5 accent-zinc-200"
            />
            <label htmlFor="card" className="flex-1 text-sm">
              <span className="font-medium">Cartão</span>
            </label>
          </div>
        </fieldset>

        {isCard && (
          <div className="grid grid-cols-2 items-end gap-3">
            <div className="col-span-2 mt-2">
              <label htmlFor="parc" className="mb-1 block text-sm font-medium">
                Parcelas
              </label>
              <select
                id="parc"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100"
                value={state.parcels}
                onChange={(e) =>
                  dispatch({
                    type: "parcels",
                    value: parseInt(e.target.value, 10),
                  })
                }
              >
                {parcelas.map((p) => (
                  <option key={p.n} value={p.n}>
                    {/* {p.n}x de {fmtBRL(p.perInstallmentCents)}{" "}
                    {p.n === 1 ? "(taxa 3,99%)" : ""} */}
                    {p.n}x de {fmtBRL(p.perInstallmentCents)} — total{" "}
                    {fmtBRL(p.totalCents)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Card>

      <div className="relative hidden lg:block">
        <Button
          id="checkout-submit"
          onClick={() => {
            setSubmitting(true);
            onSubmit();
          }}
          loading={submitting}
          disabled={!canSubmit || submitting}
          aria-busy={submitting}
          className="w-full"
        >
          {submitting
            ? "Processando…"
            : isPix
            ? "Finalizar Compra com PIX (0% taxa)"
            : "Finalizar Compra"}
        </Button>

        {!canSubmit && !submitting && (
          <span
            aria-hidden
            className="absolute inset-0 cursor-not-allowed"
            onClick={() => {
              setAttempted(true);
              const targetId = emailInvalidUI ? "email" : "cpf";
              const el = document.getElementById(targetId);
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
              el?.focus();
            }}
          />
        )}
        <p className="text-center text-xs text-zinc-500">
          Ao finalizar você concorda com os termos de uso.
        </p>
      </div>

      <Modal
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        title="Sucesso!"
      >
        <div className="p-6">
          <h3 className="text-lg font-semibold">
            Compra realizada com sucesso!
          </h3>
          <p className="mt-2 text-sm text-zinc-200">
            Obrigado por comprar conosco. Em breve você receberá um e-mail com
            os detalhes da sua compra.
          </p>
        </div>
      </Modal>
    </div>
  );
}
