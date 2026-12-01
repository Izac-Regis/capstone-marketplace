# NordeShopping

Plataforma de e-commerce multi-vendedor com backend em **Spring Boot + MongoDB**, organizada segundo os princípios de **Clean Architecture**.

> **Status:** o backend foi refatorado para Clean Architecture. As regras de negócio dos services ainda são stubs (`UnsupportedOperationException`). O frontend possui a estrutura base (Clean Architecture + MVVM), mas as telas ainda são placeholders.

> Documentação específica do backend: [`backend/README.md`](backend/README.md).
> Documentação específica do frontend: [`frontend/README.md`](frontend/README.md).

## Stack

- **Java 21** e **Spring Boot 3.4.1**
- **Spring Web**, **Spring Security** com JWT (JJWT 0.12.6) e **Bean Validation**
- **Spring Data MongoDB** com replica set para transações (MongoDB 7)
- **MapStruct 1.6.3** para mapeamento entre camadas
- **Lombok**
- **Springdoc OpenAPI** (Swagger UI)
- **Actuator** (health, info e metrics)
- **Docker** e **Docker Compose**
- **Next.js 16 + TypeScript** (estrutura base do frontend com Clean Architecture e MVVM)

## Arquitetura

O backend segue a regra de dependência: `infrastructure -> application -> domain`. O domínio não conhece Spring, MongoDB nem detalhes de transporte.

```text
backend/src/main/java/com/capstone/marketplace/
├── config/             # UseCaseConfig, MongoConfig, SwaggerConfig
├── domain/
│   ├── model/          # Entidades de domínio puras
│   ├── repository/     # Interfaces de persistência
│   └── exception/      # Exceções de negócio
├── application/
│   ├── dto/            # Commands, queries e results
│   ├── usecase/        # Coordenadores das operações
│   └── service/        # Regras de negócio
├── infrastructure/
│   ├── persistence/    # Documents, mappers, repositories e implementações
│   └── security/       # JWT, UserDetails e SecurityConfig
└── presentation/
    ├── controller/
    ├── dto/
    ├── mapper/
    └── exception/
```

Fluxo de uma requisição:

```text
HTTP -> Controller -> UseCase -> Service -> Repository -> MongoDB
```

Os DTOs de `presentation` são records com validação e nomes do contrato HTTP; os de `application` são records independentes de transporte. Os mappers fazem a conversão entre eles. Exceções de negócio ficam em `domain/exception` e são traduzidas para HTTP em `presentation/exception/GlobalExceptionHandler`.

## Requisitos

- Docker e Docker Compose v2
- Java 21 (para executar o backend fora do Docker)
- Maven 3.9+ ou o wrapper `./mvnw`

## Como executar

### Com Docker Compose

1. Crie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

2. Ajuste os segredos no `.env` se necessário.

3. Suba o MongoDB e o backend:

   ```bash
   docker compose up -d --build mongodb backend mongo-express
   ```

   O serviço `frontend` está definido no Compose, mas as telas ainda são placeholders. Para subir também o frontend, use `docker compose up -d --build backend frontend`.

4. Acesse:

   - API: `http://localhost:8080/api`
   - Swagger UI: `http://localhost:8080/api/swagger-ui.html`
   - OpenAPI JSON: `http://localhost:8080/api/api-docs`
   - Health: `http://localhost:8080/api/actuator/health`
   - Mongo Express: `http://localhost:8081`

5. Para acompanhar os logs:

   ```bash
   docker compose logs -f backend
   ```

6. Para parar os serviços:

   ```bash
   docker compose down
   ```

   Use `docker compose down -v` para remover também o volume de dados do MongoDB.

### Backend local

1. Suba apenas o MongoDB:

   ```bash
   docker compose up -d mongodb
   ```

2. Execute a aplicação:

   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

   Se o wrapper não estiver executável:

   ```bash
   chmod +x mvnw
   ```

   Se o Java padrão não for 21, configure `JAVA_HOME` antes de executar.

> O arquivo `.env` é carregado automaticamente pelo Docker Compose. Ao rodar o backend localmente, use as variáveis de ambiente do sistema ou os valores padrão de `application.properties`.

### Frontend local

1. Instale as dependências e configure o ambiente:

   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   ```

2. Suba o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   O frontend fica em `http://localhost:3000` e consome a API em `http://localhost:8080/api`.

3. Para validar a estrutura base:

   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   ```

> As telas ainda são placeholders. O guia de arquitetura, autenticação e passo a passo para implementar features está em [`frontend/README.md`](frontend/README.md).

## Build e testes

```bash
cd backend
./mvnw clean package
./mvnw test
```

### Cobertura de testes

```bash
./scripts/check-coverage.sh
```

O script executa backend (JaCoCo) e frontend (Vitest/V8), aplica limites mínimos e gera os relatórios em `backend/target/site/jacoco/` e `frontend/coverage/`. Para executar apenas um lado:

```bash
cd backend && ./mvnw verify -Pcoverage -Dtest='!MarketplaceApplicationTests'
cd frontend && npm run test:coverage
```

Os testes incluem `RecordJsonTest`, que valida o contrato JSON dos DTOs de apresentação (records) sem precisar de MongoDB, e o teste de contexto, que usa `src/test/resources/application-test.properties` e espera um MongoDB em `localhost:27017/capstone_test`. O MongoDB do Compose possui autenticação habilitada; nesse caso, ajuste a URI de teste ou utilize Testcontainers (as dependências já estão declaradas no `pom.xml`).

## Variáveis de ambiente

O Docker Compose lê as variáveis do arquivo `.env`:

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `MONGO_ROOT_USER` | `admin` | Usuário root do MongoDB |
| `MONGO_ROOT_PASSWORD` | `admin123` | Senha do usuário root |
| `MONGO_APP_USER` | `capstone_app` | Usuário da aplicação |
| `MONGO_APP_PASSWORD` | `capstone_secret` | Senha do usuário da aplicação |
| `SPRING_PROFILES_ACTIVE` | `dev` | Perfil ativo do Spring Boot |
| `ADMIN_EMAIL` | vazio | E-mail da conta ADMIN criada na inicialização (dev) |
| `ADMIN_PASSWORD` | vazio | Senha da conta ADMIN — mínimo de 8 caracteres (dev) |
| `ADMIN_NAME` | `Administrador` | Nome exibido da conta ADMIN |
| `JWT_SECRET` | valor de desenvolvimento | Segredo para assinatura dos tokens JWT |
| `JWT_EXPIRATION_MS` | `86400000` | Expiração do token em milissegundos (24h) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | URL pública da API para o frontend |

O backend também aceita `SPRING_DATA_MONGODB_URI` e `SPRING_DATA_MONGODB_DATABASE` como sobrescritas opcionais. O Compose já define esses valores a partir das credenciais do usuário da aplicação.

### Quality gate no GitLab CI

Os jobs `backend:quality` e `frontend:quality` enviam a análise ao SonarQube e aguardam o resultado do quality gate (`sonar.qualitygate.wait=true`). Configure as variáveis de CI/CD `SONAR_HOST_URL` (URL do SonarQube acessível pelos runners) e `SONAR_TOKEN` (token com permissão de análise). Os projetos no SonarQube são `capstone-backend` e `capstone-frontend`.

## Endpoints

Todos os endpoints são prefixados por `/api`.

### Autenticação

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/v1/auth/login` | Público |

### Usuários

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/v1/users` | Público |
| `GET` | `/v1/users/me` | Autenticado |
| `PATCH` | `/v1/users/me` | Autenticado |
| `PATCH` | `/v1/users/me/password` | Autenticado |

### Produtos

| Método | Rota | Acesso |
| --- | --- | --- |
| `GET` | `/v1/products` | Público |
| `GET` | `/v1/products/{productId}` | Público |
| `POST` | `/v1/products` | Autenticado |
| `PUT` | `/v1/products/{productId}` | Autenticado |
| `PATCH` | `/v1/products/{productId}` | Autenticado |

#### `GET /v1/products` Filtragem, ordenação e paginação (JSON:API)

Retorna produtos com `status = ACTIVE` e `stock > 0`. Content-Type da resposta: `application/vnd.api+json`.

**Parâmetros de query**

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `filter[name]` | string | — | Busca parcial por nome, sem distinção de maiúsculas |
| `filter[category]` | string | — | Filtra por categoria (igualdade) |
| `filter[sellerId]` | string | — | Filtra por vendedor (igualdade) |
| `filter[minPrice]` | decimal | — | Preço mínimo, inclusivo |
| `filter[maxPrice]` | decimal | — | Preço máximo, inclusivo |
| `sort` | string | `-createdAt` | Campo(s) de ordenação separados por vírgula; prefixo `-` = decrescente. Campos permitidos: `name`, `price`, `createdAt` |
| `page[number]` | inteiro ≥ 1 | `1` | Número da página (base 1) |
| `page[size]` | inteiro 1–100 | `10` | Itens por página |

**Erros 400** (formato JSON:API): sort inválido, filtro desconhecido, número inválido, `page[number] < 1`, `page[size]` fora de 1–100, `minPrice > maxPrice`.

**Exemplos de consultas**

```bash
# 1. Busca por nome parcial e categoria com ordenação por preço crescente
GET /api/v1/products?filter[name]=camisa&filter[category]=Sports&sort=price

# 2. Filtragem por faixa de preço e ordenação decrescente com paginação
GET /api/v1/products?filter[minPrice]=50.00&filter[maxPrice]=200.00&sort=-price&page[number]=1&page[size]=10

# 3. Múltiplos critérios de ordenação combinados (por data desc e nome asc)
GET /api/v1/products?sort=-createdAt,name
```

**Abordagem Técnica e Correspondência aos Padrões (JSON:API)**

- **Padrão adotado:** [JSON:API v1.1](https://jsonapi.org/), com media type `application/vnd.api+json`.
- **Filtros e Parâmetros:** Uso da convenção `filter[campo]` para filtros exatos e faixas, `sort` com prefixo `-` para ordenação decrescente e `page[number]`/`page[size]` para paginação baseada em página.
- **Formato dos Recursos:** Objetos contendo `type`, `id`, `attributes` e `relationships` desacoplados, além de nós de topo `meta` e `links` com HATEOAS (`self`, `first`, `prev`, `next`, `last`) preservando os parâmetros originais da consulta.
- **Tratamento de Erros:** Erros 400 serializados segundo o padrão JSON:API (`errors[].status`, `title`, `detail`, `source.parameter`).
- **Tecnologias:** Spring Boot 3.4.1, Spring Data MongoDB (`Criteria` e `MongoTemplate` com conversão de `BigDecimal` para `Decimal128` no MongoDB para precisão monetária) e testes de integração com Testcontainers (MongoDB 7.0).

**Exemplo de resposta**

```json
{
  "data": [{
    "type": "products",
    "id": "...",
    "attributes": { "name": "...", "price": 150.00, "stock": 5, "category": "...", "images": [], "createdAt": "..." },
    "relationships": { "seller": { "data": { "type": "users", "id": "..." } } },
    "links": { "self": "/v1/products/{id}" }
  }],
  "meta": { "totalItems": 42, "totalPages": 5, "currentPage": 1, "pageSize": 10 },
  "links": { "self": "...", "first": "...", "prev": null, "next": "...", "last": "..." }
}
```

### Carrinho

| Método | Rota | Acesso |
| --- | --- | --- |
| `GET` | `/v1/cart` | Autenticado |
| `POST` | `/v1/cart/items` | Autenticado |
| `PATCH` | `/v1/cart/items/{productId}` | Autenticado |
| `DELETE` | `/v1/cart/items/{productId}` | Autenticado |

### Favoritos

| Método | Rota | Acesso |
| --- | --- | --- |
| `GET` | `/v1/users/me/favorites` | Autenticado |
| `PUT` | `/v1/users/me/favorites/{productId}` | Autenticado |
| `DELETE` | `/v1/users/me/favorites/{productId}` | Autenticado |

### Pedidos

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/v1/orders/checkout` | Autenticado |
| `GET` | `/v1/orders` | Autenticado |
| `GET` | `/v1/orders/{requestId}` | Autenticado |
| `GET` | `/v1/orders/seller` | Autenticado |

### Avaliações

| Método | Rota | Acesso |
| --- | --- | --- |
| `GET` | `/v1/products/{productId}/reviews` | Público |
| `POST` | `/v1/products/{productId}/reviews` | Autenticado |
| `PUT` | `/v1/reviews/{reviewId}/relevance` | Autenticado |
| `DELETE` | `/v1/reviews/{reviewId}/relevance` | Autenticado |

### Solicitações de vendedor

| Método | Rota | Acesso |
| --- | --- | --- |
| `POST` | `/v1/seller-applications` | Autenticado |
| `GET` | `/v1/admin/seller-applications` | `ADMIN` |
| `PATCH` | `/v1/admin/seller-applications/{applicationId}/approve` | `ADMIN` |
| `PATCH` | `/v1/admin/seller-applications/{applicationId}/reject` | `ADMIN` |

A solicitação é criada como `PENDING` e só concede `SELLER` após aprovação. A conta ADMIN é criada na subida do backend quando `ADMIN_EMAIL`/`ADMIN_PASSWORD` estão definidos — não promova usuários pela API pública. O painel administrativo fica em `/admin/seller-applications` (acesso por URL direta) e usa o proxy `/api/proxy`, que injeta o JWT do cookie. Contratos e códigos de erro em `docs/API_CONTRACTS.md`.

## Banco de dados

- MongoDB 7.0 em replica set `rs0`, necessário para transações multi-documento.
- O script `docker/mongodb/init/01-init-db.js` cria o usuário da aplicação, as coleções, os validadores JSON Schema e os índices.
- Coleções: `users`, `seller_applications`, `products`, `favorites`, `carts`, `cart_items`, `orders`, `order_items`, `payments`, `reviews` e `review_votes`.
- Os dados ficam no volume Docker `mongodb_data`.

## Estrutura do repositório

```text
.
├── backend/              # API Spring Boot
│   ├── src/
│   ├── Dockerfile
│   ├── pom.xml
│   └── mvnw
├── docker/
│   └── mongodb/
│       └── init/         # Script de inicialização do MongoDB
├── frontend/             # Next.js + TypeScript (estrutura base; telas pendentes)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Estado atual da implementação

- Modelos de domínio puros, DTOs de aplicação e de apresentação como records, use cases coordenadores e services com regras de negócio (stubs).
- Implementações de repositório com CRUD e paginação.
- Controllers, DTOs de apresentação com validação, mappers e tratamento global centralizado de exceções em `presentation`.
- Segurança com JWT, `UserDetailsService` e configuração de CORS.
- Regras de negócio dos services pendentes de implementação.
- Frontend com estrutura base em Clean Architecture + MVVM (contratos, adapters HTTP, BFF de autenticação com cookie `httpOnly`, providers e rotas reservadas).
- Telas, ViewModels e regras de UI do frontend pendentes de implementação.

## Melhorias futuras

Itens fora do escopo atual do fluxo de aprovação de vendedor, registrados para evolução posterior:

1. **Notificações/polling:** sinalizar ao solicitante quando a decisão for tomada (o card da conta tem atualização manual).
2. **Moderação de avaliações:** campo `status` (`VISIBLE`/`HIDDEN`/`REMOVED`) e auditoria (`moderatedBy`, `moderatedAt`) em `Review`, filtro em `ReviewService.listReviews`, ajuste no validador de `reviews` (`01-init-db.js`) e endpoints admin. Começar por ocultar/restaurar; denúncia de usuários depois.
3. **Verificação de anúncios:** status de revisão em `Product`, gate nas consultas públicas (`ProductService`), painel admin e backfill dos produtos existentes para não quebrar carrinho, checkout e favoritos.
4. **Papel `MODERATOR`:** separar "aprovar contas" de "moderar conteúdo" com `hasAnyRole(ADMIN, MODERATOR)`, seed próprio e matriz de permissões — somente se o produto passar a exigir segregação.
5. **Integridade concorrente:** índice único parcial para uma solicitação `PENDING` por `userId`, após deduplicar dados existentes.
6. **Limpeza de vocabulário:** remover `BUYER` do validador e alinhar `CONSUMER`/`SELLER`/`ADMIN` em contratos, Postman e documentação (`docs/API_CONTRACTS.md`, `frontend/docs/CONTRATOS_API.md`).
7. **Atualização da coleção Postman:** concluída via `frontend/docs/api/scripts/generate-collections.mjs`, incluindo endpoints admin, `GET /seller-applications/me`, imagens, avaliações e execução automatizada com Newman (`npm run test:api`).
8. **Auditoria central:** coleção de eventos de decisão (quem aprovou/rejeitou, quando e motivo) para relatórios, em vez de campos esparsos na solicitação.
9. **Alternativas de aprovação:** aprovação imediata, código de convite, verificação por e-mail/telefone, autoaprovação com restrições ou SLA — reavaliar se o fluxo humano se tornar gargalo.
10. **Documentação geral desatualizada:** o README raiz ainda afirma que os services são stubs (seção "Estado atual da implementação"); corrigir em commit separado.

Já implementado: `GET /v1/seller-applications/me` com status, motivo de rejeição e datas, exibido em um card na conta do solicitante.
11. **Tela admin de categorias:** reutilizar o padrão do painel de solicitações para expor `POST /v1/admin/categories`.
