# Coleções de API — Capstone Marketplace

Coleções versionadas para explorar e testar os endpoints da API no **Postman** e no **Insomnia**.

- **Fonte de verdade:** `scripts/generate-collections.mjs`. Os arquivos JSON são gerados a partir dele.
- **Postman:** inclui scripts de captura de tokens/IDs e asserções de contrato.
- **Insomnia:** espelha as mesmas requisições, com scripts de captura de variáveis no ambiente.
- **Cobertura:** 25 endpoints, distribuídos em 9 pastas (33 requisições, incluindo cenários negativos e cleanup).

## Arquivos

```text
docs/api/
├── README.md
├── scripts/
│   └── generate-collections.mjs
├── postman/
│   ├── Capstone-Marketplace.postman_collection.json
│   ├── Capstone-Marketplace-Local.postman_environment.json
│   └── Capstone-Marketplace-CI.postman_environment.json
└── insomnia/
    └── Capstone-Marketplace.insomnia.json
```

## Base URL

```text
http://localhost:8080/api
```

O contexto `/api` vem de `server.servlet.context-path` no backend. As requisições usam `/v1/...` a partir daí.

## Importação

### Postman

1. Abra o Postman e importe `postman/Capstone-Marketplace.postman_collection.json`.
2. Importe `postman/Capstone-Marketplace-Local.postman_environment.json`.
3. Selecione o ambiente **Capstone Marketplace - Local**.
4. Execute as pastas na ordem numérica (`00` a `08`).

### Insomnia

1. Abra o Insomnia e importe `insomnia/Capstone-Marketplace.insomnia.json`.
2. Selecione o ambiente **Local**.
3. Execute as requisições na ordem das pastas.

> A coleção Insomnia foi gerada a partir das mesmas definições da Postman. As asserções completas de contrato existem apenas na versão Postman; no Insomnia há scripts de captura de variáveis (`buyerToken`, `productId`, `orderId`, etc.).

## Pré-requisitos

1. Suba o stack:

   ```bash
   docker compose up -d mongodb backend mongo-express
   ```

2. Confirme a API:

   ```bash
   curl http://localhost:8080/api/actuator/health
   ```

3. **Crie e promova um vendedor.** O cadastro público (`POST /v1/users`) sempre cria `CONSUMER`; não existe endpoint para virar `SELLER`.

### Seed do vendedor

Cadastre o vendedor pela API (ou use um e-mail existente):

```bash
curl -X POST http://localhost:8080/api/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Vendedor Teste","email":"seller@example.com","password":"Senha@123"}'
```

Depois promova o usuário no MongoDB. Ajuste usuário/senha root e o e-mail conforme o seu `.env`:

```bash
docker compose exec mongodb mongosh \
  -u admin -p admin123 --authenticationDatabase admin capstone_marketplace \
  --eval 'db.users.updateOne({ email: "seller@example.com" }, { $set: { roles: ["SELLER"], updatedAt: new Date() } })'
```

Alternativa: use o Mongo Express em `http://localhost:8081`, edite o documento em `users` e altere `roles` para `["SELLER"]`.

As variáveis `sellerEmail` e `sellerPassword` do ambiente devem corresponder ao vendedor semeado. O login retorna como papel principal o primeiro item de `roles`.

## Ordem de execução

| Pasta | Conteúdo |
|---|---|
| `00 - Preparação e Auth` | Cadastro do comprador (gera e-mail único) e login do comprador/vendedor; captura tokens e IDs |
| `01 - Usuários` | Perfil, atualização de dados e senha |
| `02 - Produtos` | Listagem pública, detalhe, criação (SELLER), PUT e PATCH |
| `03 - Favoritos` | Listagem e favoritar |
| `04 - Carrinho` | Consultar, adicionar/incrementar e definir quantidade |
| `05 - Pedidos` | Checkout, histórico do comprador, detalhe e pedidos do vendedor |
| `06 - Avaliações` | Listagem pública, publicação e marcar como relevante |
| `07 - Cenários negativos` | 401, 403, 404, 409 e 400 |
| `08 - Cleanup` | Remoção de item, favorito, relevância e inativação do produto |

As operações `DELETE` e a inativação ficam em `08 - Cleanup` para não quebrar o fluxo do checkout. Execute a coleção completa no **Collection Runner** com a opção de manter a ordem das pastas.

## O que funciona hoje

A arquitetura está pronta, mas as regras de negócio dos services ainda são stubs (`UnsupportedOperationException`). Hoje funcionam:

- `POST /v1/users`
- `POST /v1/auth/login`
- `GET /v1/users/me`

As requisições de negócio (produtos, carrinho, favoritos, pedidos e avaliações) estão escritas conforme o contrato, mas retornarão `500` até os services serem implementados. Os cenários de segurança e validação (`401`, `403`, `400`, `409`) já podem passar. Para validar apenas o que já existe, execute:

1. `00 - Preparação e Auth > Cadastrar comprador`
2. `00 - Preparação e Auth > Login comprador`
3. `01 - Usuários > Meu perfil`

## Variáveis principais

| Variável | Descrição |
|---|---|
| `baseUrl` | `http://localhost:8080/api` |
| `buyerEmail` / `buyerPassword` | Credenciais do comprador; o cadastro gera um e-mail único por execução |
| `sellerEmail` / `sellerPassword` | Credenciais do vendedor semeado |
| `buyerToken` / `sellerToken` | Capturados nos logins |
| `buyerId` / `sellerId` | Capturados no cadastro/login/criação de produto |
| `productId` | Capturado na listagem ou criação de produto |
| `orderId` | Capturado no checkout |
| `reviewId` | Capturado na publicação da avaliação |
| `page` / `size` | Paginação (padrão `0` / `20`) |
| `paymentMethod` | Método do checkout simulado |
| `invalidToken` | Token inválido para o cenário 401 |

Nenhum token real é versionado. Os valores de senha são apenas de desenvolvimento.

## Nomes de campos

As coleções seguem os DTOs reais do backend, que divergem em alguns pontos de `docs/CONTRATOS_API.md`:

- `isActive` (não `ativo`)
- `nota` no request de avaliação; `rate` e `relevant` na resposta
- `itens` na resposta de pedido do comprador
- `tipoToken` e `expiresIn` no login

## Segurança

- Não commite ambientes pessoais com tokens.
- O JWT expira em 24h (`JWT_EXPIRATION_MS`); refaça o login para renovar.
- Não use as credenciais padrão fora do ambiente local.
- Requisições de escrita alteram dados reais do banco local. Para resetar, use `docker compose down -v` (remove o volume do MongoDB).

## Regeneração

Após alterar endpoints ou scripts, edite `scripts/generate-collections.mjs` e execute:

```bash
node docs/api/scripts/generate-collections.mjs
```

Isso regrava os arquivos Postman e Insomnia de forma consistente. Não edite os JSON manualmente para evitar divergência.

## Automação futura

A coleção Postman pode ser executada em CI com o Newman:

```bash
npx newman run docs/api/postman/Capstone-Marketplace.postman_collection.json \
  -e docs/api/postman/Capstone-Marketplace-CI.postman_environment.json
```

O Insomnia pode ser executado com o Inso CLI. A automação em CI não faz parte desta entrega.
