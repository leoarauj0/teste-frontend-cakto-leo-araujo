"use client";
import { useState } from "react";

export function CouponAccordion() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");

  return (
    <div className="rounded-xl border border-zinc-800">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-sm"
      >
        <span>Aplicar cupom de desconto</span>
        <span className="text-zinc-400">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="border-t border-zinc-800 p-3">
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="SEU-CUPOM"
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-500"
            />
            <button
              className="rounded-lg bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-900 disabled:opacity-50"
              disabled={!code}
            >
              Aplicar
            </button>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            (Cupom mock – não altera valores ainda)
          </p>
        </div>
      )}
    </div>
  );
}
