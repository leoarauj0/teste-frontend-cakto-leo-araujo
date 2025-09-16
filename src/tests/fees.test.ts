import { buildSummary, calcularParcelas } from '@/lib/fees';
import { describe, expect, it } from 'vitest';

const G = 29700;

describe('Fees', () => {
  it('pix sem taxa', () => {
    const s = buildSummary(G, 'pix', 1);
    expect(s.feeCents).toBe(0);
    expect(s.netCents).toBe(G);
  });
  it('cartão 1x 3,99%', () => {
    const s = buildSummary(G, 'card', 1);
    expect(s.feeCents).toBe(Math.round(G * 0.0399));
  });
  it('12 parcelas existem', () => {
    const list = calcularParcelas(G, 12);
    expect(list.length).toBe(12);
  });
});
