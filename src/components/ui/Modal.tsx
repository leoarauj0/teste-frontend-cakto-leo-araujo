"use client";
import { useEffect, useRef } from "react";
import Confetti from "react-confetti";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
};

export function Modal({ open, onClose, title, children, action }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    // foca no botão de fechar quando abrir
    const id = setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      // role="dialog"
      // aria-modal="true"
      className="fixed inset-0 z-[100] grid place-items-center p-4"
      onClick={onClose}
    >
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40 " />

      {/* card glass */}
      <div
        className="relative z-10 w-full max-w-md rounded-3xl p-[1px]  bg-black/10 backdrop-blur-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-[calc(1.5rem-1px)] border border-white/20 bg-white/10 backdrop-blur-xl p-6 text-zinc-100">
          {title && <h3 className="text-lg font-semibold mb-2">{title}</h3>}
          <div className="text-sm text-zinc-200">{children}</div>

          {action && <div className="mt-4">{action}</div>}

          <button
            ref={closeRef}
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full border border-white/30 bg-white/10 px-2 py-1 text-xs text-zinc-100 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            Fechar
          </button>
        </div>
      </div>

      <Confetti width={window.innerWidth} height={window.innerHeight} />
    </div>
  );
}
