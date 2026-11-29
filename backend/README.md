# Capstone Marketplace - Backend

API REST do marketplace multi-vendedor, construída com **Spring Boot 3.4.1**, **Java 21** e **MongoDB 7**. O código segue os princípios de **Clean Architecture**, mantendo o domínio independente de frameworks e detalhes de infraestrutura.

> **Status:** as regras de negócio dos services ainda são stubs (`UnsupportedOperationException`). As implementações de repositório, controllers, mapeamentos e segurança já estão estruturados.

## Stack

- Java 21
- Spring Boot 3.4.1
- Spring Web e Bean Validation
- Spring Security com JWT (JJWT 0.12.6)
- Spring Data MongoDB (MongoDB 7 em replica set)
- MapStruct 1.6.3
- Lombok
- Springdoc OpenAPI (Swagger UI)
- Actuator
- Maven 3.9+ ou Maven Wrapper (`mvnw`)
- Docker multi-stage (JDK para build, JRE para runtime)

## Arquitetura

A regra de dependência é `infrastructure -> application -> domain`. O pacote `domain` não importa Spring, MongoDB ou classes de transporte.

```text
src/main/java/com/capstone/marketplace/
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

Os use cases e services são classes comuns, sem anotações do Spring. Os beans são registrados em `config/UseCaseConfig.java`.

### DTOs e tratamento de erros

- DTOs de `presentation/dto` são records, carregam validação Jakarta Bean Validation e representam o contrato HTTP.
- DTOs de `application/dto` são records independentes de HTTP, usados como entrada e saída dos use cases.
- `presentation/mapper` converte requests em commands/queries e results em responses.
- Exceções de negócio ficam em `domain/exception` e não conhecem HTTP.
- `presentation/exception/GlobalExceptionHandler` centraliza a tradução das exceções para `ErrorResponse` e para os status HTTP correspondentes.

A separação entre DTOs de apresentação e de aplicação é intencional: isola o contrato HTTP das entradas e saídas dos use cases, mantendo validação e serialização fora da aplicação.

## Requisitos

- Java 21
- Maven 3.9+ ou o wrapper incluído
- MongoDB 7 em replica set `rs0` (recomendado via Docker Compose)

## Configuração

As configurações principais estão em `src/main/resources/application.properties`:

| Propriedade | Valor padrão | Descrição |
| --- | --- | --- |
| `server.port` | `8080` | Porta HTTP |
| `server.servlet.context-path` | `/api` | Prefixo de todos os endpoints |
| `spring.data.mongodb.uri` | `mongodb://capstone_app:capstone_secret@localhost:27017/capstone_marketplace?authSource=capstone_marketplace&replicaSet=rs0` | Conexão com o MongoDB |
| `spring.data.mongodb.database` | `capstone_marketplace` | Nome do banco |
| `app.jwt.secret` | valor de desenvolvimento | Segredo para assinatura dos tokens |
| `app.jwt.expiration-ms` | `86400000` | Expiração do token (24h) |

## Como executar

### Com Docker Compose

A partir da raiz do repositório:

```bash
cp .env.example .env
docker compose up -d --build mongodb backend
```

O Compose inicia o MongoDB, aguarda o healthcheck do replica set e então sobe o backend.

- API: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/api/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/api/api-docs`
- Health: `http://localhost:8080/api/actuator/health`

Para acompanhar os logs:

```bash
docker compose logs -f backend
```

### Localmente

1. Suba o MongoDB a partir da raiz do repositório:

   ```bash
   docker compose up -d mongodb
   ```

2. Execute o backend:

   ```bash
   cd backend
   chmod +x mvnw
   ./mvnw spring-boot:run
   ```

Se o Java 21 não for o padrão do sistema, informe o `JAVA_HOME`:

```bash
JAVA_HOME=/caminho/para/jdk-21 ./mvnw spring-boot:run
```

> O arquivo `.env` é carregado pelo Docker Compose, não pelo Spring Boot. Em execução local, use variáveis de ambiente do sistema ou os valores padrão de `application.properties`.

## Build

```bash
cd backend
./mvnw clean package
```

O artefato é gerado em `target/marketplace-api-1.0.0-SNAPSHOT.jar`. Para executá-lo:

```bash
java -jar target/marketplace-api-1.0.0-SNAPSHOT.jar
```

O build utiliza:

- Lombok e MapStruct como annotation processors
- `lombok-mapstruct-binding` para integração entre os dois
- Spring Boot Maven Plugin para gerar o JAR executável

## Testes

```bash
./mvnw test
```

### Cobertura

```bash
./mvnw verify -Pcoverage -Dtest='!MarketplaceApplicationTests'
```

O perfil `coverage` ativa o JaCoCo, gera `target/site/jacoco/index.html` (além de XML/CSV) e falha
se a cobertura cair abaixo de **25% de instruções**, **40% de branches**, **25% de linhas**,
**35% de complexidade** ou **25% de métodos**. `MarketplaceApplicationTests` é excluído porque
exige um MongoDB local sem autenticação; o restante da suíte usa Testcontainers.

## Lint

```bash
./mvnw checkstyle:check
```

O Maven Checkstyle usa `backend/checkstyle.xml`, versionado e configurado no `pom.xml`. O job `backend:lint` do GitLab CI executa o mesmo comando.

Os testes incluem:

- `RecordJsonTest`: valida a serialização e desserialização dos DTOs de apresentação como records, incluindo `isActive`, aliases JSON e `ErrorResponse`. Não requer MongoDB.
- `MarketplaceApplicationTests.contextLoads`: carrega o contexto Spring com o perfil `test`, definido em `src/test/resources/application-test.properties`. Ele espera um MongoDB em:

```text
mongodb://localhost:27017/capstone_test
```

O MongoDB do Docker Compose possui autenticação habilitada. Para rodar o teste de contexto com ele, ajuste a URI de teste ou utilize Testcontainers (as dependências já estão declaradas no `pom.xml`).

## Docker

Build da imagem:

```bash
docker build -t capstone-backend .
```

A imagem usa dois estágios:

1. `eclipse-temurin:21-jdk-alpine` para compilar com o Maven Wrapper.
2. `eclipse-temurin:21-jre-alpine` para executar o JAR com usuário não-root.

O runtime expõe a porta `8080` e possui healthcheck em `/api/actuator/health`.

## Variáveis de ambiente

O backend pode ser configurado pelas seguintes variáveis:

| Variável | Descrição |
| --- | --- |
| `SPRING_DATA_MONGODB_URI` | URI completa de conexão com o MongoDB |
| `SPRING_DATA_MONGODB_DATABASE` | Nome do banco de dados |
| `SPRING_PROFILES_ACTIVE` | Perfil ativo do Spring |
| `ADMIN_EMAIL` | E-mail da conta ADMIN criada na inicialização (dev) |
| `ADMIN_PASSWORD` | Senha da conta ADMIN — mínimo de 8 caracteres (dev) |
| `ADMIN_NAME` | Nome exibido da conta ADMIN |
| `JWT_SECRET` | Segredo para assinatura dos tokens JWT |
| `JWT_EXPIRATION_MS` | Tempo de expiração do token em milissegundos |
| `SERVER_PORT` | Porta HTTP (sobrescreve `server.port`) |

No Docker Compose, `SPRING_DATA_MONGODB_URI` é montada automaticamente a partir de `MONGO_APP_USER` e `MONGO_APP_PASSWORD`.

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

A listagem aceita `status`, `page` e `size`; a rejeição aceita `{ "reason": "..." }` (máximo de 500 caracteres). Contratos completos em `../docs/API_CONTRACTS.md`.

## Banco de dados

- MongoDB 7 em replica set `rs0`, necessário para transações multi-documento.
- O script de inicialização fica em `../docker/mongodb/init/01-init-db.js`.
- O script cria o usuário da aplicação, as coleções, os validadores JSON Schema e os índices.
- Coleções: `users`, `seller_applications`, `products`, `favorites`, `carts`, `cart_items`, `orders`, `order_items`, `payments`, `reviews` e `review_votes`.
- Os documentos de persistência ficam em `infrastructure/persistence/document`.
- As implementações em `infrastructure/persistence` implementam as interfaces de `domain/repository` e oferecem operações de CRUD e paginação.

## Segurança

- `SecurityConfig` configura autenticação stateless, CORS, BCrypt, as rotas públicas e o controle de acesso por papel (`CONSUMER`, `SELLER`, `ADMIN`).
- `JwtAuthenticationFilter` valida o token Bearer, recarrega o usuário para aplicar papéis e status atuais (rejeitando contas `INACTIVE`/`SUSPENDED`) e popula o contexto de segurança.
- `ForbiddenReason` traduz negações de acesso `403` em códigos específicos (`ADMIN_ROLE_REQUIRED`, `SELLER_ROLE_REQUIRED`, `FORBIDDEN`).
- `AdminAccountInitializer` cria a conta `ADMIN` inicial na subida da aplicação quando `ADMIN_EMAIL` e `ADMIN_PASSWORD` estão definidos.
- `JwtTokenProvider` gera e valida os tokens.
- `CustomUserDetailsService` carrega usuários via `domain.repository.UserRepository`.
- `UserPrincipal` utiliza o modelo de domínio `User`.
- Requisições não autenticadas recebem `401`; sem permissão, `403`, no formato de `ErrorResponse`.

Rotas públicas:

- `POST /v1/users`
- `POST /v1/auth/login`
- `GET /v1/products/**`
- `GET /v1/categories/**`
- Swagger, OpenAPI e Actuator (`/actuator/health/**`, `/actuator/info`)

### Exemplos de consultas (Autenticação e Autorização)

```bash
# 1. Pesquisa de produtos (público, sem token -> 200 OK)
curl -i http://localhost:8080/api/v1/products

# 2. Checkout sem token -> 401 UNAUTHORIZED
curl -i -X POST http://localhost:8080/api/v1/orders/checkout \
  -H "Content-Type: application/json" \
  -d '{"paymentMethod":"PIX"}'

# 3. Avaliar produto sem token -> 401 UNAUTHORIZED
curl -i -X POST http://localhost:8080/api/v1/products/651f8a2b3c1d4e5f6a7b0001/reviews \
  -H "Content-Type: application/json" \
  -d '{"nota":5,"comment":"Excelente"}'

# 4. Criar produto como CONSUMER -> 403 SELLER_ROLE_REQUIRED
curl -i -X POST http://localhost:8080/api/v1/products \
  -H "Authorization: Bearer $CONSUMER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Teclado RGB","description":"ABNT2","price":250.00,"stock":10}'

# 5. Editar produto de outro vendedor -> 403 PRODUCT_OWNERSHIP_REQUIRED
curl -i -X PUT http://localhost:8080/api/v1/products/651f8a2b3c1d4e5f6a7b0001 \
  -H "Authorization: Bearer $OTHER_SELLER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alterado","description":"Desc","price":100.00,"stock":1,"isActive":true}'

# 6. Listar solicitações de vendedor sem papel ADMIN -> 403 ADMIN_ROLE_REQUIRED
curl -i http://localhost:8080/api/v1/admin/seller-applications \
  -H "Authorization: Bearer $SELLER_TOKEN"

# 7. Criar categoria como ADMIN -> 201 Created
curl -i -X POST http://localhost:8080/api/v1/admin/categories \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Eletrônicos","description":"Hardware e acessórios"}'

# 8. Listar e aprovar solicitação de vendedor como ADMIN -> 200 OK
curl -i "http://localhost:8080/api/v1/admin/seller-applications?status=PENDING&page=0&size=20" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
curl -i -X PATCH http://localhost:8080/api/v1/admin/seller-applications/{applicationId}/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 9. Rejeitar com motivo -> 200 REJECTED (papéis do usuário permanecem inalterados)
curl -i -X PATCH http://localhost:8080/api/v1/admin/seller-applications/{applicationId}/reject \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Dados insuficientes"}'

# 10. Solicitar papel de vendedor -> 201 PENDING; repetir -> 409 SELLER_APPLICATION_PENDING
curl -i -X POST http://localhost:8080/api/v1/seller-applications \
  -H "Authorization: Bearer $CONSUMER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"storeName":"Loja do Izac","description":"Artesanatos"}'
```

## Como adicionar uma nova funcionalidade

1. Crie ou ajuste o modelo em `domain/model`.
2. Defina ou ajuste a interface de persistência em `domain/repository`.
3. Defina commands, queries e results em `application/dto`.
4. Implemente as regras de negócio em `application/service`.
5. Crie ou ajuste o coordenador em `application/usecase`.
6. Registre os beans de service e use case em `config/UseCaseConfig`.
7. Implemente documento, mapper, repositório Mongo e `*RepositoryImpl` em `infrastructure/persistence`.
8. Crie DTOs de apresentação como records com validação, mapper e controller em `presentation`.
9. Adicione testes cobrindo o service/use case e a implementação de repositório.

## Documentação da API

Com a aplicação em execução:

- Swagger UI: `http://localhost:8080/api/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/api/api-docs`

## Estrutura do backend

```text
backend/
├── .mvn/wrapper/         # Maven Wrapper
├── src/
│   ├── main/
│   │   ├── java/com/capstone/marketplace/
│   │   └── resources/application.properties
│   └── test/
│       ├── java/com/capstone/marketplace/
│       └── resources/application-test.properties
├── Dockerfile
├── pom.xml
├── mvnw
└── mvnw.cmd
```
