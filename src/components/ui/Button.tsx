import { ButtonHTMLAttributes } from "react";

/**
 * Botão básico com acessibilidade e estado de loading.
 * - `loading`: mostra spinner, seta `aria-busy` e desabilita o botão.
 * - Por padrão usa `type="button"` para evitar submit acidental.
 */
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function Button({
  className = "",
  loading = false,
  disabled,
  type,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type ?? "button"}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center rounded-xl px-4 py-3 font-medium shadow-sm",
        "bg-emerald-950/40 text-white hover:bg-emerald-500/80",
        "focus:outline-none focus:ring-2 focus:ring-emerald-500",
        "transition active:scale-[0.98]",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        // evita efeito de active quando desabilitado
        isDisabled ? "active:scale-100" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {loading && (
        <svg
          className="mr-2 h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="4"
          />
          <path
            d="M22 12a10 10 0 0 1-10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span>{children}</span>
    </button>
  );
}
