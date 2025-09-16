import { describe, it, expect } from "vitest";
import { isValidCpf, maskCpf, onlyDigits } from "@/lib/cpf";

describe("CPF utils", () => {
  it("maskCpf", () => {
    expect(maskCpf("52998224725")).toBe("529.982.247-25");
    expect(maskCpf("529.982.247-25")).toBe("529.982.247-25");
    expect(maskCpf("52998224725123")).toBe("529.982.247-25"); // trunca
  });

  it("isValidCpf - válidos", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
  });

  it("isValidCpf - inválidos", () => {
    expect(isValidCpf("000.000.000-00")).toBe(false);
    expect(isValidCpf("11111111111")).toBe(false);
    expect(isValidCpf("529.982.247-24")).toBe(false); // DV errado
    expect(isValidCpf("5299822472")).toBe(false); // incompleto
  });

  it("onlyDigits", () => {
    expect(onlyDigits("a1.b2-c3")).toBe("123");
  });
});
