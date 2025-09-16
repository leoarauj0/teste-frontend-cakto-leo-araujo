```md
# ARCHITECTURE

Mini Checkout de Produto Digital — arquitetura técnica e decisões de projeto.

> **Modelo financeiro adotado:** **taxa no COMPRADOR**.  
> Ao pagar no cartão, o **total do comprador** = **produto + taxa**; o produtor recebe o **valor do produto**.  
> PIX tem **0%** de taxa.

---

## Visão geral

A página `/checkout` é dividida em duas colunas:

- **Esquerda (rolável)**: Itens → Dados pessoais → Pagamento → Ação (Finalizar)  
  _`lg:overflow-y-auto` + `.scrollbar-none` para esconder a barra visualmente._
- **Direita (fixa/sticky)**: Resumo ao vivo (derivado do estado) + Cupom + Garantia  
  _`lg:sticky lg:top-4` e nenhum `overflow` nos ancestrais do aside._

## Fluxo de estado

`CheckoutProvider` (Context + Reducer) mantém:
{ email: string, cpf: string, method: 'pix'|'card', parcels: number }

- A coluna **esquerda** atualiza o estado.
- A coluna **direita** (`SummaryLiveRight`) deriva o `Summary` com `buildSummary(...)`.

## Regras de negócio

- PIX 0%
- Cartão 1x: 3,99%
- Cartão 2..12x: 4,99% + 2% por parcela extra
- Cálculo em **centavos** (evita flutuação decimal)
- `buildSummary`: gross, fee, net, economia vs PIX

## Acessibilidade

- Landmarks com `aria-labelledby`
- Campos com `aria-invalid` e mensagens em `Field` (live region)
- Botão desabilitado com overlay que orienta o usuário (focus + scroll no primeiro inválido)

## Performance

- `getStaticProps` + **ISR** (`revalidate`) para atualizar preço sem rebuild
- `useMemo` nos cálculos e parcelamento
- Split Client/Server: componentes interativos são Client; resto é Server/estático

## Diretórios

- `pages/` (Pages Router): `checkout.tsx` e `api/checkout.ts`
- `components/checkout/`: UI e containers do fluxo
- `lib/`: domínio (taxas, CPF, moeda, tipos)
- `app/globals.css`: Tailwind + util de scrollbar
```
