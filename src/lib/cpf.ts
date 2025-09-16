/**
 * @file Utilitários de CPF.
 *
 * - `onlyDigits`: remove caracteres não numéricos.
 * - `maskCpf`: aplica máscara dinâmica `000.000.000-00` enquanto digita.
 * - `isValidCpf`: valida CPF por dígitos verificadores (rejeita sequências).
 *
 * Regras de validação:
 * - Comprimento exato: 11 dígitos.
 * - Rejeita sequências repetidas (ex.: 000..., 111..., ...).
 * - DV1: pesos 10..2 sobre os 9 primeiros dígitos.
 * - DV2: pesos 11..2 sobre os 10 primeiros dígitos.
 * - Fórmula do DV: (soma * 10) % 11; se resultado 10 → DV = 0.
 */

export const onlyDigits = (v: string) => v.replace(/\D+/g, "");

/** Aplica máscara `000.000.000-00` ao valor informado (trunca em 11 dígitos). */
export function maskCpf(input: string) {
  const d = onlyDigits(input).slice(0, 11);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 9);
  const p4 = d.slice(9, 11);
  let out = p1;
  if (p2) out += "." + p2;
  if (p3) out += "." + p3;
  if (p4) out += "-" + p4;
  return out;
}

/**
 * Valida CPF (aceita com/sem máscara).
 * Retorna `true` somente quando os 11 dígitos e os DVs são válidos.
 */
export function isValidCpf(input: string): boolean {
  const cpf = onlyDigits(input);
  if (cpf.length !== 11) return false;

  // rejeita sequências do mesmo dígito (000..., 111..., etc.)
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  // helper: converte char numérico para número (mais rápido que parseInt)
  const d = (i: number) => cpf.charCodeAt(i) - 48; // '0' = 48

  // calcula DV com pesos decrescentes: slice=9 -> pesos 10..2; slice=10 -> 11..2
  const calcDV = (slice: number) => {
    let sum = 0;
    for (let i = 0; i < slice; i++) {
      sum += d(i) * (slice + 1 - i);
    }
    const mod = (sum * 10) % 11;
    return mod === 10 ? 0 : mod;
  };

  const dv1 = calcDV(9);
  const dv2 = calcDV(10);
  return dv1 === d(9) && dv2 === d(10);
}
