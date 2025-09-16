export function GuaranteeBanner() {
  return (
    <div className="rounded-2xl border border-emerald-700/40 bg-emerald-950/40 p-4 text-emerald-300">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-900/60">🛡️</div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Você tem 15 dias de garantia</p>
          <p className="text-xs text-emerald-200/80">
            Experimente! Se não gostar, devolvemos seu dinheiro. Sem letras miúdas.
          </p>
        </div>
      </div>
    </div>
  );
}
