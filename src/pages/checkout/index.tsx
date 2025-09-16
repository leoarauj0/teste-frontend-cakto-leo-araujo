/**
 * @file Página /checkout (Pages Router)
 *
 * Responsabilidade:
 * - Renderiza o layout em 2 colunas (esquerda scrollável, direita sticky)
 * - Injeta o CheckoutProvider para sincronizar formulário (esq) e resumo (dir)
 *
 * Decisão:
 * - Pages Router com `getStaticProps` (+ ISR revalidate) por simplicidade e compatibilidade
 *
 * A11Y:
 * - Usa `aria-labelledby` para associar headings às regiões (section/aside)
 *
 * Performance:
 * - Summary da direita é derivado do estado global (useMemo via SummaryLiveRight)
 * - Coluna direita sticky; scroll só na esquerda (overflow isolado)
 *
 * Observações:
 * - A imagem `/payments.png` usa `next/image` com `sizes` para evitar CLS
 * - Revalidate para atualizar preço sem rebuild completo
 */

import type { GetStaticProps, InferGetStaticPropsType } from "next";
import Head from "next/head";
import Image from "next/image";
import { getProduct } from "@/lib/product";

import { Card } from "@/components/ui/Card";
import { CouponAccordion } from "@/components/checkout/Coupon";
import { GuaranteeBanner } from "@/components/checkout/GuaranteeBanner";
import { Checkout } from "@/components/checkout/Checkout";
import { CheckoutProvider } from "@/components/checkout/CheckoutContext";
import { SummaryLiveRight } from "@/components/checkout/SummaryLiveRight";
import { useCheckoutState } from "@/components/checkout/CheckoutContext";
import { Button } from "@/components/ui/Button";
import { Scroll } from "phosphor-react";

type ProductProps = Awaited<ReturnType<typeof getProduct>>;

export const getStaticProps: GetStaticProps<{
  product: ProductProps;
}> = async () => {
  const product = await getProduct();
  return {
    props: { product },
    // revalida a cada 60s (ajuste como preferir)
    revalidate: 60,
  };
};

export default function CheckoutPage({
  product,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  function MobileFooterCTA() {
    const { method } = useCheckoutState();
    const isPix = method === "pix";

    return (
      <div
        className="lg:hidden sticky bottom-0 left-0 right-0 z-40 border-t border-zinc-800
                    bg-zinc-950/80 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60 px-4 py-3"
      >
        <Button
          className="w-full"
          onClick={() => window.dispatchEvent(new Event("checkout:submit"))}
        >
          {isPix ? "Finalizar Compra com PIX (0% taxa)" : "Finalizar Compra"}
        </Button>
      </div>
    );
  }
  return (
    <main className="min-h-dvh bg-zinc-950 p-4">
      <Head>
        <title>Checkout • {product.name}</title>
        <meta
          name="description"
          content={`Compra do ${product.name} — produtor ${product.producer}`}
        />
      </Head>

      <div className="mx-auto max-w-6xl">
        <CheckoutProvider>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
            {/* ESQUERDA (scroll invisível) */}
            <section
              className="space-y-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-1 scrollbar-none"
              aria-labelledby="sec-itens-form"
            >
              <h2 id="sec-itens-form" className="sr-only">
                Itens e formulário
              </h2>
              <Checkout
                product={{
                  name: product.name,
                  producer: product.producer,
                  currentPriceCents: product.currentPriceCents,
                  originalPriceCents: product.originalPriceCents,
                }}
              />
            </section>

            {/* DIREITA (fixa) */}
            <aside
              className="space-y-4 lg:sticky lg:top-4 lg:self-start"
              aria-labelledby="sec-resumo"
            >
              <Card className="bg-zinc-900 text-zinc-100 border-zinc-800">
                <header className="mb-3 flex items-center gap-2 border-b border-zinc-800 pb-3">
                  <Scroll size={20} className="text-zinc-400" />
                  <h2 id="sec-resumo" className="text-lg font-semibold">
                    Resumo
                  </h2>
                </header>
                <SummaryLiveRight
                  grossCents={product.currentPriceCents}
                  producer={product.producer}
                />
                <div className="mt-4">
                  <CouponAccordion />
                </div>
              </Card>

              <div className="flex items-center justify-center">
                <Image
                  src="/payments.png"
                  alt="Formas de pagamento aceitas"
                  width={180}
                  height={40}
                  priority
                  sizes="(min-width: 1024px) 180px, 140px"
                />
              </div>

              <GuaranteeBanner />
            </aside>
          </div>

          <MobileFooterCTA />
        </CheckoutProvider>
      </div>
    </main>
  );
}
