import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  // sem bg padrão: a cor vem do className em cada uso
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
