# Frontend — NordeShopping

Estrutura base do frontend em **Next.js 16 (App Router) + TypeScript**, organizada com
**Clean Architecture** e **MVVM**.

> **Status:** aqui existe apenas o **core da arquitetura** (contratos, adapters, BFF de
> autenticação, providers, componentes base e rotas reservadas). **Nenhuma tela ou regra de
> negócio de UI foi implementada** — as páginas são placeholders para o time evoluir.
>
> O backend também ainda tem regras de negócio em stub (`UnsupportedOperationException`).
> Várias operações vão retornar 500 até os services serem implementados.

---

## 1. Stack e decisões

| Decisão | Escolha | Motivo |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | Server Components para SEO e Client Components para interação |
| Linguagem | TypeScript `strict` | Contrato da API tipado e refatoração segura |
| Estilo | Tailwind CSS 4 | Sem runtime, tokens em `globals.css` |
| Estado de servidor | TanStack Query 5 | Cache, loading, retry, invalidação e mutações |
| Estado de UI | Zustand 5 | Somente estado efêmero (menu, drawer etc.) |
| Formulários | React Hook Form + Zod | Validação espelhando o backend |
| Testes | Vitest + V8 | Testes unitários de domínio/infraestrutura com medição de cobertura |
| Lint/format | ESLint 9 + Prettier | Inclui regra que protege as camadas |

### Regra de ouro: onde cada dado vive

- **Dado vindo da API** → TanStack Query (nunca Zustand).
- **Estado efêmero de interface** → Zustand.
- **Token JWT** → cookie `httpOnly` (nunca `localStorage`, nunca em estado React).

---

## 2. Como rodar o projeto

Pré-requisitos: Node.js 22+ e o backend rodando em `http://localhost:8080/api`.

```bash
cd frontend
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm install
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend/Swagger: `http://localhost:8080/api/swagger-ui.html`

### Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (gera `.next/standalone`) |
| `npm run start` | Sobe o build de produção |
| `npm run lint` | ESLint (inclui a regra de dependência entre camadas) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest (uma execução) |
| `npm run test:watch` | Vitest em watch |
| `npm run test:coverage` | Vitest com cobertura V8 e verificação de limites mínimos |
| `npm run format` | Prettier |

### Cobertura

```bash
npm run test:coverage
```

O relatório é escrito em `frontend/coverage/` (`index.html`, `lcov.info` e resumo no terminal). O
comando falha se a cobertura cair abaixo de **40% de statements**, **50% de branches**,
**30% de functions** ou **40% de lines**. Os limites ficam em `vitest.config.mts`; o diretório
`coverage/` é ignorado pelo Git.

---

## 3. Arquitetura

```
┌──────────────────────────────────────────────────────────┐
│ presentation                                             │
│ app/ (rotas) · views/ (View) · viewmodels/ (ViewModel)    │
│ components/ui · stores/ · validation/ · lib/             │
└───────────────────────────┬──────────────────────────────┘
                            │ chama casos de uso
┌───────────────────────────▼──────────────────────────────┐
│ application                                              │
│ usecases/ (orquestração; sem React/Next/fetch)           │
└───────────────────────────┬──────────────────────────────┘
                            │ depende de portas
┌───────────────────────────▼──────────────────────────────┐
│ domain                                                   │
│ entities/ · repositories/ (interfaces) · errors/         │
└───────────────────────────▲──────────────────────────────┘
                            │ implementa as portas
┌───────────────────────────┴──────────────────────────────┐
│ infrastructure                                           │
│ http/ (client, erros, cookie, BFF) · repositories/       │
│ config/ (env) · container.ts · server-container.ts       │
└──────────────────────────────────────────────────────────┘
```

**Regra de dependência:** `presentation → application → domain`.
`infrastructure` implementa as portas de `domain` e é montada no composition root.
`domain` não importa nada de React, Next, fetch ou camadas superiores.

O ESLint **falha o build** se alguém violar essa regra (`eslint.config.mjs`).

### Estrutura de pastas

```text
frontend/
├── src/
│   ├── app/                          # Rotas (App Router) e BFF
│   │   ├── api/
│   │   │   ├── auth/                 # login, register, logout, session (httpOnly)
│   │   │   └── proxy/[...path]/      # proxy autenticado para o backend
│   │   ├── cart/ favorites/ orders/  # rotas protegidas (placeholders)
│   │   ├── account/ login/ register/ # placeholders
│   │   ├── products/[productId]/     # placeholder
│   │   ├── seller/products/          # listagem, busca, edição e pausa/reativação (SELLER)
│   │   │   └── new/                  # cadastro com upload de imagens (SELLER)
│   │   ├── layout.tsx                # shell (header + providers)
│   │   ├── page.tsx                  # home/placeholder
│   │   ├── error.tsx not-found.tsx
│   │   └── globals.css
│   │
│   ├── domain/                       # PURO
│   │   ├── entities/                 # User, Product, Cart, Order, Review, Page
│   │   ├── repositories/             # portas (interfaces)
│   │   └── errors/app-error.ts       # AppError + kind
│   │
│   ├── application/
│   │   └── usecases/                 # Auth, Product, Cart, Favorite, Order, Review
│   │
│   ├── infrastructure/
│   │   ├── config/                   # server-env.ts, public-env.ts
│   │   ├── http/
│   │   │   ├── http-client.ts        # fetch isomórfico + query + timeout
│   │   │   ├── api-error.ts          # ErrorResponse -> AppError
│   │   │   ├── backend-fetch.ts      # chamada crua (server-only)
│   │   │   └── auth-cookie.ts        # cookie httpOnly (server-only)
│   │   ├── repositories/             # adapters HTTP
│   │   ├── container.ts              # composition root do browser
│   │   └── server-container.ts       # composition root do servidor
│   │
│   ├── presentation/
│   │   ├── viewmodels/               # hooks (use-session etc.)
│   │   ├── views/                    # View (componentes)
│   │   ├── components/ui/            # Button, Input, Card, Spinner
│   │   ├── stores/                   # Zustand (UI)
│   │   ├── validation/               # schemas Zod
│   │   └── lib/                      # cn, getErrorMessage
│   │
│   └── proxy.ts                      # guard de rotas protegidas (Next 16)
├── public/
├── Dockerfile
├── eslint.config.mjs
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.mts
└── package.json
```

---

## 4. MVVM na prática

| MVVM | No projeto |
| --- | --- |
| **Model** | `domain` (entidades, erros, portas) + `application` (casos de uso) |
| **ViewModel** | hooks em `presentation/viewmodels/` |
| **View** | componentes em `presentation/views/` e rotas em `app/` |

Regras:

1. **View não faz fetch.** Ela recebe dados e callbacks do ViewModel (ou props).
2. **ViewModel não conhece HTTP.** Ele chama `container.*` (casos de uso), nunca `fetch`.
3. **ViewModel é o único lugar com TanStack Query/Zustand** para aquela tela.
4. **Server Component** não tem hooks: use `getServerContainer()` diretamente para leitura
   inicial. Use ViewModel apenas em Client Components interativos.

Exemplo de ViewModel:

```ts
// src/presentation/viewmodels/use-products.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";

export function useProducts(search: string) {
  return useQuery({
    queryKey: ["products", { search }],
    queryFn: () => container.products.list({ search, page: 0, size: 20 }),
  });
}
```

Exemplo de View:

```tsx
// src/presentation/views/products/product-list.tsx
"use client";

import { useProducts } from "@/presentation/viewmodels/use-products";
import { getErrorMessage } from "@/presentation/lib/error-message";

export function ProductList({ search }: { search: string }) {
  const { data, isPending, error } = useProducts(search);

  if (isPending) return <p>Carregando…</p>;
  if (error) return <p>{getErrorMessage(error)}</p>;

  return (
    <ul>
      {data.content.map((product) => (
        <li key={product.id}>
          {product.name} — R$ {product.price}
        </li>
      ))}
    </ul>
  );
}
```

Alternativa server-side (página pública, sem interação):

```tsx
// src/app/products/page.tsx
import { getServerContainer } from "@/infrastructure/server-container";

export default async function ProductsPage() {
  const { products } = await getServerContainer();
  const page = await products.list({ page: 0, size: 20 });
  // renderizar page.content
}
```

---

## 5. Autenticação (BFF + cookie httpOnly)

O JWT **nunca chega ao JavaScript do browser**.

```
Browser
  │  POST /api/auth/login { email, password }
  ▼
Next BFF (src/app/api/auth/login/route.ts)
  │  POST http://backend:8080/api/v1/auth/login
  ▼
Spring Boot
  │  200 { token, tipoToken, expiresIn, user }
  ▼
Next BFF grava Set-Cookie: capstone_token=<jwt>; HttpOnly; SameSite=Lax; Path=/
  │  200 { user, expiresIn }   ← sem token
  ▼
Browser

Depois:
Browser → GET /api/proxy/v1/cart
  → proxy lê o cookie e injeta Authorization: Bearer <jwt>
  → Spring Boot
```

- `POST /api/auth/register` cria o usuário e já faz login automático.
- `POST /api/auth/logout` apaga o cookie.
- `GET /api/auth/session` valida o cookie em `/v1/users/me` e devolve `{ user: null }` quando
  não há sessão.
- `src/proxy.ts` (antigo `middleware`) redireciona rotas privadas para
  `/login?redirect=...` quando o cookie não existe.
- `getServerContainer()` lê o cookie no servidor e injeta o Bearer nas chamadas.

> **Importante:** `server-env.ts` e tudo que importa `server-only` não pode ser usado em
> Client Components. O ESLint e o próprio Next acusam esse erro.

---

## 6. Contrato da API

Todos os endpoints têm prefixo `/api` (context path do Spring). O proxy do Next já cuida
disso: no browser, chame `/api/proxy/v1/...`.

| Método | Rota | Acesso | Porta / caso de uso |
| --- | --- | --- | --- |
| `POST` | `/v1/auth/login` | Público | BFF `/api/auth/login` |
| `POST` | `/v1/users` | Público | BFF `/api/auth/register` |
| `GET` | `/v1/users/me` | Autenticado | `AuthRepository.getSession` |
| `PATCH` | `/v1/users/me` | Autenticado | `AuthRepository.updateProfile` |
| `PATCH` | `/v1/users/me/password` | Autenticado | `AuthRepository.updatePassword` |
| `GET` | `/v1/products` | Público | `ProductRepository.list` |
| `GET` | `/v1/products/{id}` | Público | `ProductRepository.getById` |
| `POST` | `/v1/products` | SELLER | `ProductRepository.create` |
| `PUT` | `/v1/products/{id}` | SELLER | `ProductRepository.update` |
| `PATCH` | `/v1/products/{id}` | SELLER | `ProductRepository.patch` |
| `GET` | `/v1/cart` | Autenticado | `CartRepository.get` |
| `POST` | `/v1/cart/items` | Autenticado | `CartRepository.addItem` |
| `PATCH` | `/v1/cart/items/{productId}` | Autenticado | `CartRepository.updateItemQuantity` |
| `DELETE` | `/v1/cart/items/{productId}` | Autenticado | `CartRepository.removeItem` |
| `GET` | `/v1/users/me/favorites` | Autenticado | `FavoriteRepository.list` |
| `PUT` | `/v1/users/me/favorites/{productId}` | Autenticado | `FavoriteRepository.add` |
| `DELETE` | `/v1/users/me/favorites/{productId}` | Autenticado | `FavoriteRepository.remove` |
| `POST` | `/v1/orders/checkout` | Autenticado | `OrderRepository.checkout` |
| `GET` | `/v1/orders` | Autenticado | `OrderRepository.listBuyerOrders` |
| `GET` | `/v1/orders/{requestId}` | Autenticado | `OrderRepository.getBuyerOrder` |
| `GET` | `/v1/orders/seller` | SELLER | `OrderRepository.listSellerOrders` |
| `GET` | `/v1/products/{id}/reviews` | Público | `ReviewRepository.listByProduct` |
| `POST` | `/v1/products/{id}/reviews` | Autenticado | `ReviewRepository.create` |
| `PUT` | `/v1/reviews/{id}/relevance` | Autenticado | `ReviewRepository.addRelevance` |
| `DELETE` | `/v1/reviews/{id}/relevance` | Autenticado | `ReviewRepository.removeRelevance` |

### Formatos que costumam confundir

- **Paginação** (`PageResponse`): `{ content, currentPage, pageSize, totalPages, totalElements }`.
  O parâmetro de ordenação é `sort=price,asc` (formato Spring).
- **Pedido do comprador**: o campo de itens chama-se **`itens`** (não `items`).
- **Item do carrinho**: o nome do produto chama-se **`nameProduct`**.
- **Avaliação**: o payload usa **`nota`** (o backend aceita `rate`/`rating` como alias).
- **Login**: a resposta do backend usa `tipoToken`; o BFF remove o `token` antes de devolver.
- **Erro** (`ErrorResponse`): `{ code, message, details?, timestamp, path }`.

---

## 7. Variáveis de ambiente

Copie `.env.example` para `.env.local`.

| Variável | Padrão | Uso |
| --- | --- | --- |
| `API_URL` | `http://localhost:8080/api` | URL interna do backend (server/BFF) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Links absolutos/metadata |
| `AUTH_COOKIE_NAME` | `capstone_token` | Nome do cookie httpOnly |
| `AUTH_COOKIE_MAX_AGE` | `86400` | Validade do cookie (segundos) |

No Docker Compose, `API_URL` é definido como `http://backend:8080/api`.

---

## 8. Como adicionar uma nova feature

Exemplo: listagem de produtos.

1. **Contrato** — se o dado ainda não existe, crie/ajuste o tipo em `domain/entities`.
2. **Porta** — declare o método em `domain/repositories/*-repository.ts`.
3. **Caso de uso** — exponha o método em `application/usecases/*-use-cases.ts`.
4. **Adapter** — implemente a chamada HTTP em `infrastructure/repositories/http-*`.
5. **Registro** — adicione no `container.ts` (browser) e/ou `server-container.ts` (server).
6. **ViewModel** — crie o hook em `presentation/viewmodels/use-*.ts`.
7. **View** — crie o componente em `presentation/views/**`.
8. **Rota** — conecte View + ViewModel em `app/**/page.tsx`.
9. **Validação** — schemas Zod em `presentation/validation/` (espelhando o backend).
10. **Testes** — domínio/infraestrutura em `*.test.ts` com Vitest.

Convenções:

- Query keys: `["products", filtros]`, `["cart"]`, `["orders", page]`, `["session"]`.
- Após mutação, invalide a query afetada (`queryClient.invalidateQueries`).
- Mensagens de erro sempre via `getErrorMessage(error)`.
- Não use `localStorage` para JWT.
- Não importe `server-env` em Client Component.
- Prefira `async/await` nos casos de uso e deixe `try/catch` para a View/ViewModel.

---

## 9. Docker

O `Dockerfile` usa build multi-stage e `output: "standalone"`.

```bash
# na raiz do repositório
docker compose up -d --build backend frontend
```

- Frontend: `http://localhost:3000`
- O container do frontend fala com o backend por `http://backend:8080/api`.

---

## 10. O que já existe × o que falta

### Pronto (core)

- Configuração de Next.js, TypeScript, Tailwind, ESLint (com regra de camadas), Prettier e Vitest.
- Contratos de domínio e portas de todos os módulos.
- Casos de uso e adapters HTTP de todos os módulos.
- `HttpClient` isomórfico com query params, timeout e tradução de erros.
- BFF de login/cadastro/logout/sessão com cookie `httpOnly`.
- Proxy autenticado e guard de rotas privadas.
- Composition roots de browser e servidor.
- Provider do TanStack Query, ViewModel de sessão, store de UI.
- Componentes base (`Button`, `Input`, `Card`, `Spinner`) e app shell.
- Testes do núcleo de HTTP/erros.

### Pendente (features)

- Telas de login, cadastro, catálogo, detalhe, carrinho, favoritos, pedidos, conta e vendedor.
- ViewModels e formulários de cada tela.
- Regras de UI (paginação visual, estados vazios, toasts, badges de status etc.).
- Testes de componentes/end-to-end.
- Implementação das regras de negócio no backend (hoje em stub).

---

## 11. Referências

- Backend: [`../backend/README.md`](../backend/README.md)
- Swagger: `http://localhost:8080/api/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/api/api-docs`

---

## 12. Atividade #2 — Interface de Filtragem de Produtos (Figma)

Para a Atividade #2, foi implementada a **Alternativa 1 (Filtragem por categorias e faixa de preço)** integrada ao endpoint `GET /v1/products` desenvolvido na Atividade #1, seguindo o design do Figma (**13 Search Input** e **14 Filter**).

### 12.1. Abordagem e Arquitetura

- **Domain (`domain/entities/product.ts`):** Entidade `Product` enriquecida e contrato `ProductListQuery` com suporte a `name`, `category`, `minPrice`, `maxPrice`, `sort` e paginação.
- **Infrastructure (`infrastructure/repositories/http-product-repository.ts`):** Serializador estrito para query params no padrão **JSON:API** (`filter[name]`, `filter[category]`, `filter[minPrice]`, `filter[maxPrice]`, `sort`, `page[number]`, `page[size]`). Desserializador mapeando `data[].attributes`, `relationships` e `meta` para `Page<Product>`.
- **Presentation / ViewModel (`presentation/viewmodels`):**
  - `useProductFilters`: controle reativo do estado dos filtros (busca, categoria selecionada, faixa de preço, ordenação e modal).
  - `useProductCatalog`: orquestrador com TanStack Query para fetching, cache e estados de transição.
- **Presentation / Views (`presentation/views/catalog`):**
  - `CatalogHeader`: Header amarelo (`#FCD228`) com menu, logo NS Norde Shopping, busca com botão de limpar e botão My Cart.
  - `CategoryCards`: 6 blocos coloridos (Gym, Beauty, Gadgets, Games, Dine, Sports) para filtragem rápida.
  - `FilterBar`: barra de ordenação (`Sort By: Popularity, Menor Preço, Maior Preço, Nome`) e gatilho do modal de filtros.
  - `FilterModal`: modal popup correspondente à tela 14 do Figma, com pills de marca/categoria, inputs Min/Max de `Price (USD)`, curva SVG de densidade e slider duplo.
  - `ProductCard`: cards de produtos com badge "Featured", preço formatado e fallback visual.
  - `ProductImageCarousel`: galeria compartilhada; no detalhe oferece setas, indicadores e contador, e no card avança as fotos automaticamente durante o hover, voltando à capa ao sair.

### 12.2. Feedbacks da Interface

- **Carregamento (Loading):** Skeletons animados simulando os cards durante a busca.
- **Sem Resultados (Empty State):** Mensagem ilustrada com ação de "Redefinir filtros" quando a consulta não retornar produtos.
- **Tratamento de Erros:** Banner amigável com opção de tentar novamente caso a API retorne erro (ex: `minPrice > maxPrice`).

