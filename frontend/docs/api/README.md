# Coleções de API — NordeShopping

Coleções versionadas para explorar e testar os endpoints da API no **Postman**, no **Insomnia** e em automação com **Newman**.

- **Fonte de verdade:** `scripts/generate-collections.mjs`. Os arquivos JSON são gerados a partir dele.
- **Postman:** inclui captura de tokens/IDs e asserções de contrato executáveis pelo Newman.
- **Insomnia:** espelha as mesmas requisições, com scripts de captura de variáveis no ambiente.
- **Cobertura:** 35 endpoints únicos, distribuídos em 10 pastas (54 requisições, incluindo cenários negativos e cleanup).

## Arquivos

```text
docs/api/
├── README.md
├── scripts/
│   └── generate-collections.mjs
├── fixtures/
│   └── product.png
├── postman/
│   ├── NordeShopping.postman_collection.json
│   ├── NordeShopping-Local.postman_environment.json
│   └── NordeShopping-CI.postman_environment.json
└── insomnia/
    └── NordeShopping.insomnia.json
```

## Base URL

```text
http://localhost:8080/api
```

O contexto `/api` vem de `server.servlet.context-path` no backend. As requisições usam `/v1/...` a partir daí. A variável `baseUrl` pode ser sobrescrita com `--env-var "baseUrl=http://host:porta/api"`.

## Importação

### Postman

1. Abra o Postman e importe `postman/NordeShopping.postman_collection.json`.
2. Importe `postman/NordeShopping-Local.postman_environment.json`.
3. Selecione o ambiente **NordeShopping - Local**.
4. Execute as pastas na ordem numérica (`00` a `09`).

### Insomnia

1. Abra o Insomnia e importe `insomnia/NordeShopping.insomnia.json`.
2. Selecione o ambiente **Local**.
3. Execute as requisições na ordem das pastas.

> A coleção Insomnia foi gerada a partir das mesmas definições da Postman. As asserções completas de contrato existem apenas na versão Postman; no Insomnia há scripts de captura de variáveis (`buyerToken`, `adminToken`, `productId`, `orderId`, etc.).

## Pré-requisitos

1. Suba o stack completo (inclui MongoDB com replica set e MinIO para imagens):

   ```bash
   docker compose up -d --build
   ```

2. Confirme a API:

   ```bash
   curl http://localhost:8080/api/actuator/health
   ```

3. O perfil `dev` semeia automaticamente os usuários usados pela coleção:

   | Usuário       | E-mail                   | Senha       | Papel      |
   | ------------- | ------------------------ | ----------- | ---------- |
   | Comprador     | `buyer@marketplace.dev`  | `Senha@123` | `CONSUMER` |
   | Vendedor      | `seller@marketplace.dev` | `Senha@123` | `SELLER`   |
   | Administrador | `admin@marketplace.dev`  | `Senha@123` | `ADMIN`    |

   O comprador e o solicitante de vendedor são criados com e-mail único a cada execução. O fluxo de aprovação/rejeição é exercitado pela própria coleção com o usuário ADMIN.

## Ordem de execução

| Pasta                       | Conteúdo                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `00 - Preparacao e Auth`    | Cadastro do comprador e login comprador/vendedor/admin; captura tokens e IDs                                   |
| `01 - Solicitacoes e Admin` | Solicitação de vendedor, consulta, aprovação, rejeição, login do novo vendedor, listagem/criação de categorias |
| `02 - Usuarios`             | Perfil e atualização de dados                                                                                  |
| `03 - Produtos`             | Listagem JSON:API, detalhe, criação, upload de imagem, PUT e PATCH                                             |
| `04 - Favoritos`            | Listagem e favoritar                                                                                           |
| `05 - Carrinho`             | Consultar, adicionar/incrementar e definir quantidade                                                          |
| `06 - Pedidos`              | Checkout, histórico do comprador, detalhe, pedidos do vendedor e detalhe isolado                               |
| `07 - Avaliacoes`           | Listagem, publicação, filtro por nota mínima e voto de relevância                                              |
| `08 - Cenarios negativos`   | 400, 401, 403, 404 e 409, incluindo erros JSON:API                                                             |
| `09 - Cleanup`              | Remoção de item, favorito, relevância e imagem, e inativação do produto                                        |

As operações `DELETE` e a inativação ficam em `09 - Cleanup` para não quebrar o fluxo do checkout. Execute a coleção completa no **Collection Runner** (ou com Newman) mantendo a ordem das pastas.

## Cobertura atual

Todos os endpoints de negócio implementados estão representados, exceto `PATCH /v1/users/me/password`, cujo service ainda lança `UnsupportedOperationException` e, portanto, não faz parte da suíte automatizada.

A listagem de produtos usa JSON:API (`filter[...]`, `page[number]`, `page[size]` e `sort`) e responde com `data`, `meta` e `links`. Os demais endpoints usam `PageResponse` com `content`, `currentPage`, `pageSize`, `totalPages` e `totalElements`.

## Variáveis principais

| Variável                                                  | Descrição                                                                  |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| `baseUrl`                                                 | `http://localhost:8080/api`                                                |
| `buyerEmail` / `buyerPassword`                            | Credenciais do comprador; o cadastro gera um e-mail único por execução     |
| `sellerEmail` / `sellerPassword`                          | Credenciais do vendedor semeado                                            |
| `adminEmail` / `adminPassword`                            | Credenciais do ADMIN semeado                                               |
| `applicantEmail` / `rejectedEmail`                        | E-mails únicos gerados para os fluxos de vendedor                          |
| `buyerToken` / `sellerToken` / `adminToken`               | Capturados nos logins                                                      |
| `applicantToken` / `rejectedToken` / `newSellerToken`     | Capturados no fluxo de solicitação                                         |
| `buyerId` / `sellerId` / `applicantId` / `rejectedUserId` | Capturados no cadastro/login/criação de produto                            |
| `applicationId` / `rejectedApplicationId`                 | Capturados nas solicitações de vendedor                                    |
| `productId` / `orderId` / `reviewId` / `imageUrl`         | Capturados no fluxo de catálogo, pedido e avaliação                        |
| `imagePath`                                               | Caminho do fixture PNG enviado no upload (`docs/api/fixtures/product.png`) |
| `page` / `size`                                           | Paginação dos endpoints que não usam JSON:API                              |
| `paymentMethod`                                           | `CREDIT_CARD_MOCK`                                                         |
| `invalidToken`                                            | Token inválido para o cenário 401                                          |

Nenhum token real é versionado. Os valores de senha são apenas de desenvolvimento.

## Nomes de campos

As coleções seguem os DTOs reais do backend, que divergem em alguns pontos de `docs/CONTRATOS_API.md`:

- `isActive` (não `ativo`)
- `nota` no request de avaliação; `rate` e `relevant` na resposta
- `itens` na resposta de pedido do comprador; `sellerItems` na resposta do vendedor
- `tipoToken` e `expiresIn` no login
- `ratingCount` sempre presente; `ratingAverage` omitido quando a contagem é zero
- multipart usa `file` (avatar), `files` (imagens do produto) e `url` (query de exclusão)

## Regeneração

Após alterar endpoints ou scripts, edite `scripts/generate-collections.mjs` e execute:

```bash
node docs/api/scripts/generate-collections.mjs
```

Isso regrava os arquivos Postman e Insomnia de forma consistente. Não edite os JSON manualmente para evitar divergência.

## Automação com Newman

O Newman está declarado como dependência de desenvolvimento no `frontend` e a suíte é executada por:

```bash
cd frontend
npm run test:api
```

O comando usa o ambiente **NordeShopping - CI**, gera `newman-results.json` e exige a API no mesmo host. Para apontar para outro host:

```bash
npm run test:api -- --env-var "baseUrl=http://localhost:8080/api"
```

Para usar o ambiente local sem relatório JSON:

```bash
npm run test:api:local
```

O upload de imagem utiliza `docs/api/fixtures/product.png` via variável `imagePath`; mantenha o comando executado a partir de `frontend/` para que o caminho seja resolvido.

### GitLab CI

O job `api:newman` (estágio `e2e`) depende do JAR gerado por `backend:build`, sobe MongoDB em replica set e MinIO como services, inicia o backend com o perfil `dev` e executa a coleção. O service MinIO usa as mesmas credenciais de `MINIO_ACCESS_KEY`/`MINIO_SECRET_KEY` do backend e o job aguarda o healthcheck antes de iniciar a API. Publica `frontend/newman-results.json` e `backend-e2e.log` como artefatos mesmo em caso de falha.

## Segurança

- Não commite ambientes pessoais com tokens.
- O JWT expira em 24h (`JWT_EXPIRATION_MS`); refaça o login para renovar.
- Não use as credenciais padrão fora do ambiente local.
- Requisições de escrita alteram dados reais do banco local. Para resetar, use `docker compose down -v` (remove o volume do MongoDB).
