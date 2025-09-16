# Mini Checkout de Produto Digital

Checkout mobile-first para venda de curso digital com **PIX (0%)** e **Cartão** (1–12x), resumo dinâmico e foco em conversão.

**Stack**: Next.js (Pages Router) + TypeScript + TailwindCSS

## ✨ Funcionalidades

- Calculadora de taxas:
  - PIX: **0%**
  - Cartão 1x: **3,99%**
  - Cartão 2–12x: **4,99% + 2% por parcela extra**
- Formulário com validações:
  - Email com validação leve
  - CPF com máscara e dígitos verificadores
- Resumo dinâmico (taxa + líquido do produtor) refletindo método/parcelas
- Destaque PIX (0%) e economia
- UX:
  - Coluna direita **sticky** (Resumo), coluna esquerda com **scroll invisível**
  - Loading no botão “Finalizar compra”
  - Modal glass de sucesso + **confetti**
- A11Y: labels, `aria-invalid`, `aria-live`, `aria-labelledby`

---

## Como rodar localmente

### Requisitos

- Node 18.17+ ou 20.8+
- npm ou yarn

### Instalação

```bash
# com npm
npm i
npm run dev

# com yarn
yarn
yarn dev
```

## Testes (opcional)

### O projeto inclui testes unitários de CPF e taxas com Vitest.

- npm run test

# ou

- pnpm test

## Decisões técnicas (resumo)

Pages Router + getStaticProps + ISR (revalidate)
Mantém o projeto simples e compatível com o layout desejado, com atualização automática de preço sem rebuild.

Estado global com CheckoutProvider (Context + Reducer)
Sincroniza formulário (coluna esquerda) e resumo (coluna direita sticky) sem prop-drilling; evita re-render desnecessário com useMemo.

Regras de negócio em lib/
Cálculos de taxa/parcelas em centavos para precisão; CPF com máscara/validação por dígitos verificadores.

UX/Conversão
Destaque do PIX 0%, feedback de erro sem bloquear digitação, overlay didático no botão desabilitado, microanimações e modal de sucesso.

Modelo de taxa: adotado taxa no comprador, ao parcelar no cartão, o total pago pelo comprador aumenta (valor + taxa), e o produtor recebe o valor cheio do produto. A UI do resumo exibe “Taxa do pagamento” e “Total com taxa”, além da “Economia pagando PIX (0%)”.

## Estrutura (resumida)

src/
pages/
checkout.tsx # página principal (esq: form; dir: resumo sticky)
api/checkout.ts # API mock (POST)
components/
checkout/
Checkout.tsx # formulário + pagamento (Client)
CheckoutContext.tsx # estado global do checkout
SummaryLiveRight.tsx # resumo dinâmico (derivado do estado)
ItemCard.tsx # card do produto (esquerda)
Coupon.tsx # accordion de cupom (mock)
GuaranteeBanner.tsx # banner de garantia
Summary.tsx # painel de resumo (UI)
ui/
Button.tsx Card.tsx Field.tsx Modal.tsx Confetti.tsx
lib/
product.ts cpf.ts fees.ts currency.ts types.ts
styles/
globals.css # Tailwind

## API

### POST /api/checkout

Body (JSON):

```bash
{ "productId": 1, "email": "a@b.com", "cpf": "00000000000", "method": "pix|card", "parcels": 1 }
```

- Resposta 200:

```bash
{ "paymentIntentId": "pi_mock_xxx" }
```

- Erros: 400 (dados inválidos), 405 (método), 500 (genérico).

## Qualidade & A11Y

- A11Y: aria-labelledby, aria-invalid, mensagens com aria-live

- Performance: cálculos e form controlados com useMemo/reducer; ISR

- CSS: Tailwind, scroll isolado à esquerda, sticky confiável à direita

## Próximos passos

- Paleta de brand (tokens) e temas

- Integração real com PSP (PIX copia-e-cola / cartão tokenizado)

- E2E (Playwright) e métricas Web Vitals
