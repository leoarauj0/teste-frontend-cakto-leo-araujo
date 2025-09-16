"use client";
/**
 * @file Estado global do checkout (Context + Reducer).
 *
 * Responsabilidades:
 * - Centraliza os campos do fluxo (email, cpf, método, parcelas).
 * - Garante as regras: trocar para PIX força parcelas=1; parcelas sempre 1..12.
 * - Exposta via hooks (`useCheckout`, `useCheckoutState`, `useCheckoutDispatch`).
 *
 * Performance:
 * - Contexto separado para `state` e `dispatch` → componentes que só chamam `dispatch`
 *   não re-renderizam a cada mudança de estado.
 *
 * Extensões:
 * - Ação `reset` para limpar estado após compra.
 */

import {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
  type Dispatch,
} from "react";
import type { PaymentMethod } from "@/lib/types";

/** Limite superior de parcelas permitido pela plataforma. */
const MAX_PARCELS = 12;
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export type CheckoutState = {
  email: string;
  cpf: string; // pode vir mascarado; validações limpam para dígitos
  method: PaymentMethod; // 'pix' | 'card'
  parcels: number; // 1..12
};

export type CheckoutAction =
  | { type: "email"; value: string }
  | { type: "cpf"; value: string }
  | { type: "method"; value: PaymentMethod }
  | { type: "parcels"; value: number }
  | { type: "reset" };

const initialState: CheckoutState = {
  email: "",
  cpf: "",
  method: "pix",
  parcels: 1,
};

function reducer(state: CheckoutState, action: CheckoutAction): CheckoutState {
  switch (action.type) {
    case "email":
      return { ...state, email: action.value };
    case "cpf":
      return { ...state, cpf: action.value };
    case "method":
      return {
        ...state,
        method: action.value,
        // regra: PIX sempre 1x
        parcels: action.value === "pix" ? 1 : state.parcels,
      };
    case "parcels":
      return { ...state, parcels: clamp(action.value, 1, MAX_PARCELS) };
    case "reset":
      return initialState;
    default:
      return state;
  }
}

/** Contextos separados evitam re-renders em quem só usa `dispatch`. */
const StateCtx = createContext<CheckoutState | null>(null);
const DispatchCtx = createContext<Dispatch<CheckoutAction> | null>(null);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <DispatchCtx.Provider value={dispatch}>
      <StateCtx.Provider value={state}>{children}</StateCtx.Provider>
    </DispatchCtx.Provider>
  );
}

/** Lê o estado completo. Use com parcimônia para não re-renderizar demais. */
export function useCheckoutState() {
  const ctx = useContext(StateCtx);
  if (!ctx)
    throw new Error(
      "useCheckoutState deve ser usado dentro do CheckoutProvider"
    );
  return ctx;
}

/** Obtém apenas o dispatch (estável e não re-renderiza). */
export function useCheckoutDispatch() {
  const ctx = useContext(DispatchCtx);
  if (!ctx)
    throw new Error(
      "useCheckoutDispatch deve ser usado dentro do CheckoutProvider"
    );
  return ctx;
}

/** Hook utilitário que expõe { state, dispatch }.
 *  Prefira `useCheckoutDispatch()` quando não houver leitura de estado,
 *  a fim de reduzir re-renderizações desnecessárias. */
export function useCheckout() {
  return { state: useCheckoutState(), dispatch: useCheckoutDispatch() };
}
