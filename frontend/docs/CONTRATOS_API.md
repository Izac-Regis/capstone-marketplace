# Contratos da API — NordeShopping

**Versão:** 1.0  
**Base URL:** `/api/v1`  
**Formato:** JSON (`application/json`)  
**Datas:** ISO 8601 em UTC, por exemplo `2026-10-21T14:05:00Z`  
**Autenticação:** Bearer JWT, salvo nos endpoints públicos  
**Paginação:** `page` começa em `0`; `size` padrão `10`, máximo `100`.

> Este documento consolida os contratos propostos para o MVP. Campos e comportamentos que não estavam explicitamente definidos no plano foram adotados como decisões de contrato para tornar a implementação testável. Devem ser confirmados pela equipe antes de congelar a especificação.

## 1. Convenções gerais

### 1.1 Identificadores

Os exemplos usam IDs em formato semelhante a ObjectId do MongoDB. O contrato trata IDs como strings opacas: clientes não devem depender do formato interno.

### 1.2 Valores monetários

Valores são números decimais JSON, expressos em real (BR). O backend deve usar representação decimal exata, não ponto flutuante binário, para cálculos financeiros. Valores enviados pelo cliente nunca são fonte de verdade para preço, subtotal ou total.

### 1.3 Erros padronizados

Todos os erros seguem a estrutura:

```json
{
  "code": "CODIGO_DO_ERRO",
  "message": "Descrição legível do problema.",
  "details": [],
  "timestamp": "2026-10-21T14:05:00Z",
  "path": "/api/v1/recurso"
}
```

`details` é opcional e pode conter erros de validação ou informações específicas do domínio. **Não incluir senhas, tokens, dados de pagamento sensíveis ou detalhes internos de exceções**.

| HTTP | Quando usar |
|---|---|
| `400 Bad Request` | JSON inválido, parâmetro malformado ou valor fora do formato aceito |
| `401 Unauthorized` | Token ausente, expirado ou inválido; credenciais inválidas |
| `403 Forbidden` | Usuário autenticado sem permissão para a operação |
| `404 Not Found` | Recurso inexistente ou não acessível conforme a política de exposição |
| `409 Conflict` | E-mail duplicado, conflito de estado, estoque insuficiente, preço alterado ou chave idempotente reutilizada com conteúdo diferente |
| `422 Unprocessable Content` | Corpo bem formado que viola regras de validação de campos, se a equipe optar por separar esses casos de `400` |
| `429 Too Many Requests` | Limite de requisições excedido |
| `500 Internal Server Error` | Erro inesperado, sem exposição de detalhes internos |

### 1.4 Segurança e autorização

- Endpoints protegidos exigem `Authorization: Bearer <token>`.
- A identidade do comprador, vendedor ou autor de avaliação é sempre derivada do token validado no backend.
- Nunca aceitar `userId`, `buyerId`, `sellerId` ou `authorId` do cliente como prova de propriedade.
- Vendedores só podem gerenciar seus próprios produtos e consultar apenas os itens de pedido associados a esses produtos.
- Compradores só podem consultar seus próprios pedidos e carrinhos.
- Respostas não devem expor e-mail, endereço ou outros dados pessoais sem necessidade funcional explícita.

### 1.5 Paginação

Parâmetros de lista:
- `page`: inteiro maior ou igual a `0`, padrão `0`.
- `size`: inteiro entre `1` e `100`, padrão `20`.
- `sort`: campo e direção permitidos pelo endpoint, por exemplo `criadoEm,desc`.

Formato padrão:

```json
{
  "content": [],
  "currentPage": 0,
  "pageSize": 20,
  "totalPages": 0,
  "totalElements": 0
}
```

Listas sem resultados retornam `200 OK` com `content: []`.

---

## 2. Autenticação e usuários

### 2.1 `POST /api/v1/users` — Cadastro

**Autenticação:** pública.

**Request**
```json
{
  "name": "João Silva",
  "email": "usuario@email.com",
  "password": "SenhaSegura123!"
}
```

Regras:
- `name`: obrigatório, texto não vazio, até 120 caracteres.
- `email`: obrigatório, formato válido, normalizado para comparação sem diferenciar maiúsculas/minúsculas.
- `password`: obrigatória; política de tamanho e complexidade deve ser documentada e validada no backend.
- O papel inicial é `CONSUMIDOR`. O cliente não pode atribuir a si mesmo o papel `VENDEDOR` no cadastro público.
- Senha armazenada somente como hash forte, nunca em texto puro.

**`201 Created`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b8c9d",
  "name": "João Silva",
  "email": "usuario@email.com",
  "role": "CONSUMER",
  "createdAt": "2026-10-21T14:00:00Z"
}
```

Erros: `400` dados inválidos; `409 EMAIL_ALREADY_REGISTERED`.

### 2.2 `POST /api/v1/auth/login` — Login

**Autenticação:** pública.

**Request**
```json
{
  "email": "usuario@email.com",
  "password": "SenhaSegura123!"
}
```

**`200 OK`**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
  "tipoToken": "Bearer",
  "expiresIn": "2026-10-21T15:00:00Z",
  "user": {
    "id": "651f8a2b3c1d4e5f6a7b8c9d",
    "name": "João Silva",
    "email": "usuario@email.com",
    "role": "CONSUMER"
  }
}
```

Erros: `400` corpo inválido; `401 INVALID_CREDENTIALS`. A resposta não deve revelar se foi o e-mail ou a senha que falhou.

### 2.3 `GET /api/v1/users/me` — Consultar perfil

**Autenticação:** obrigatória. A identidade é obtida exclusivamente do token JWT; o endpoint não aceita `id`/`userId` do cliente.

**`200 OK`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b8c9d",
  "name": "João Silva",
  "email": "usuario@email.com",
  "role": "CONSUMER",
  "createdAt": "2026-10-21T14:00:00Z"
}
```

Erros: `401`; `403 USER_ACCESS_DENIED` se o recurso não pertencer ao usuário autenticado.

### 2.4 `PATCH /api/v1/users/me` — Atualizar dados pessoais

**Autenticação:** obrigatória.

**Request**
```json
{
  "name": "João da Silva"
}
```

Campos aceitos: `name` e, se o fluxo de confirmação for definido, `email`. Não aceitar `id`, `userId`, `papeis`, senha hash ou permissões neste endpoint; campos fora da allowlist são ignorados. Mudança de senha deve ter fluxo próprio, se entrar no escopo.

**`200 OK`**: retorna o perfil atualizado, no mesmo formato de `GET /users/me`.

Erros: `400`; `401`; `403 USER_ACCESS_DENIED` ao tentar alterar dados de terceiros; `404 USER_NOT_FOUND`; `409 EMAIL_JA_CADASTRADO`, se e-mail for alterável.

### 2.5 `PATCH /api/v1/users/me/password` — Atualizar senha

**Autenticação:** obrigatória.

**Request**
```json
{
  "password": "SenhaForte!123"
}
```

**`200 OK`**: retorna o perfil atualizado, no mesmo formato de `GET /users/me`.

Erros: `400`; `401`; `422`, se a senha não passar nos critérios de formatação.

---

## 3. Produtos

### 3.1 `GET /api/v1/products` — Listar e pesquisar

**Autenticação:** pública.

Query params (JSON:API):
- `filter[name]`: busca por nome (regex, case-insensitive).
- `filter[category]` e `filter[sellerId]`: filtros exatos.
- `filter[minPrice]` e `filter[maxPrice]`: intervalo de preço.
- `filter[minRating]` (opcional, `1` a `5`): mantém produtos cuja média de avaliações seja maior ou igual à nota informada; produtos sem avaliação ficam de fora.
- `sort`: `name`, `price` ou `createdAt`, com `-` para ordem decrescente; padrão `-createdAt`.
- `page[number]` (padrão `1`) e `page[size]` (padrão `10`, máximo `100`).

Por padrão, retorna produtos ativos e com estoque maior que zero, conforme o contrato inicial. Essa escolha significa que produtos sem estoque não aparecem na listagem; a equipe pode mudar para exibir produtos indisponíveis, desde que atualize o contrato.

**`200 OK`**
```json
{
  "data": [
    {
      "type": "products",
      "id": "651f8a2b3c1d4e5f6a7b0001",
      "attributes": {
        "name": "Teclado Mecânico RGB",
        "description": "Switch Blue, ABNT2",
        "price": 250.00,
        "stock": 15,
        "category": "Eletrônicos",
        "images": ["http://localhost:9000/marketplace-images/products/651f8a2b3c1d4e5f6a7b0001/teclado.png"],
        "createdAt": "2026-10-21T14:05:00Z",
        "ratingAverage": 4.3,
        "ratingCount": 7
      },
      "relationships": {
        "seller": {
          "data": { "type": "users", "id": "651f8a2b3c1d4e5f6a7b8c9d" }
        }
      },
      "links": { "self": "/api/v1/products/651f8a2b3c1d4e5f6a7b0001" }
    }
  ],
  "meta": {
    "totalItems": 1,
    "totalPages": 1,
    "currentPage": 1,
    "pageSize": 10
  },
  "links": {
    "self": "/api/v1/products?page[number]=1&page[size]=10",
    "first": "/api/v1/products?page[number]=1&page[size]=10",
    "prev": null,
    "next": null,
    "last": "/api/v1/products?page[number]=1&page[size]=10"
  }
}
```

### 3.2 `GET /api/v1/products/{productId}` — Detalhar produto

**Autenticação:** pública.

Retorna os detalhes do produto, incluindo `id`, `name`, `description`, `price`, `stock`, `isActive`, `images`, `category`, `createdAt`, `ratingAverage`, `ratingCount` e resumo do vendedor. `ratingAverage` é `null` quando ainda não há avaliações; o frontend exibe zero estrelas nesse caso. Produtos inativos não são exibidos ao público; a resposta para um produto inexistente ou inativo é `404 PRODUTO_NAO_ENCONTRADO`. A decisão de permitir detalhes de produtos sem estoque deve acompanhar a política de listagem.

**`200 OK`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b0001",
  "name": "Teclado Mecânico RGB",
  "description": "Switch Blue, ABNT2",
  "price": 250.00,
  "stock": 15,
  "isActive": true,
  "images": [
    "http://localhost:9000/marketplace-images/products/651f8a2b3c1d4e5f6a7b0001/teclado.png"
  ],
  "category": "Eletrônicos",
  "createdAt": "2026-10-21T14:05:00Z",
  "ratingAverage": 4.3,
  "ratingCount": 7,
  "seller": {
    "id": "651f8a2b3c1d4e5f6a7b8c9d",
    "name": "João Silva"
  }
}
```

O preço exibido é sempre `price`; o frontend não deve calcular ou exibir um preço original fictício.

### 3.3 `POST /api/v1/products` — Cadastrar produto

**Autenticação:** obrigatória; papel `SELLER`.

**Request**
```json
{
  "name": "Teclado Mecânico RGB",
  "description": "Switch Blue, ABNT2",
  "price": 250.00,
  "stock": 15
}
```

Regras: nome obrigatório; descrição conforme limite definido; preço maior que zero; estoque inteiro não negativo. O vendedor é derivado do token. `category` enviado pelo cliente é ignorado neste contrato e as imagens **não** são enviadas aqui — use `POST /api/v1/products/{produtoId}/images` após o cadastro (seção 3.7).

**`201 Created`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b0001",
  "name": "Teclado Mecânico RGB",
  "description": "Switch Blue, ABNT2",
  "price": 250.00,
  "stock": 15,
  "isActive": true,
  "sellerId": "651f8a2b3c1d4e5f6a7b8c9d"
}
```

Erros: `400`; `401`; `403 SELLER_ROLE_REQUIRED`.

### 3.4 `PUT /api/v1/products/{produtoId}` — Substituir dados comerciais

**Autenticação:** obrigatória; papel `VENDEDOR`; titularidade verificada.

`PUT` substitui todos os campos comerciais editáveis. Todos os campos abaixo são obrigatórios.

**Request**
```json
{
  "name": "Teclado Mecânico RGB V2",
  "description": "Switch Blue, ABNT2 com apoio de pulso",
  "price": 280.00,
  "stock": 20,
  "isActive": true
}
```

O `sellerId` não pode ser alterado pelo cliente. Alterações não modificam snapshots de pedidos anteriores.

**`200 OK`**: objeto atualizado no mesmo formato de cadastro, com `sellerId`.

Erros: `400`; `401`; `403`; `404 PRODUCT_NOT_FOUND`.

### 3.5 `PATCH /api/v1/products/{productId}` — Atualizar parcialmente (opcional)

**Autenticação:** obrigatória; papel `VENDEDOR`.

**Request**
```json
{
  "name": "Teclado Mecânico RGB",
  "description": "Switch Blue, ABNT2",
  "price": 250.00,
  "stock": 15
}
```

**`201 Updated`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b0001",
  "name": "Teclado Mecânico RGB",
  "description": "Switch Blue, ABNT2",
  "price": 250.00,
  "stock": 15,
  "isActive": true,
  "sellerId": "651f8a2b3c1d4e5f6a7b8c9d"
}
```

Erros: `400`; `401`; `404`; `403 SELLER_ROLE_REQUIRED`.

### 3.6 Inativação

A inativação é realizada por `PATCH /products/{productId}` com `ativo: false`. Não excluir fisicamente produtos associados a pedidos. Produtos inativos não podem ser adicionados ao carrinho nem comprados.

### 3.7 `POST /api/v1/products/{produtoId}/images` — Enviar imagens do produto

**Autenticação:** obrigatória; papel `SELLER`; titularidade verificada.

**Request** (`multipart/form-data`)

```text
files=@frente.png;type=image/png
files=@costas.jpg;type=image/jpeg
```

Regras: campo `files` repetido para cada arquivo; JPEG, PNG ou WebP; até 5 MB por arquivo; no máximo 10 imagens por produto. A primeira imagem enviada vira a capa do anúncio. O frontend envia o `FormData` diretamente para `/api/proxy/...` — o proxy repassa os bytes e injeta o JWT do cookie httpOnly.

**`201 Created`**
```json
{
  "productId": "651f8a2b3c1d4e5f6a7b0001",
  "images": [
    "https://storage.minio.local/products/651f8a2b3c1d4e5f6a7b0001/frente.png",
    "https://storage.minio.local/products/651f8a2b3c1d4e5f6a7b0001/costas.jpg"
  ]
}
```

Erros: `400 EMPTY_IMAGE_LIST`; `400 EMPTY_IMAGE_FILE`; `400 IMAGE_TOO_LARGE`; `400 INVALID_IMAGE_TYPE`; `400 MAX_PRODUCT_IMAGES_EXCEEDED`; `401`; `403 SELLER_ROLE_REQUIRED`; `404 PRODUCT_NOT_FOUND`.

> Se o cadastro suceder e o upload falhar, o produto permanece criado sem imagens. A tela de cadastro oferece "Tentar enviar imagens novamente" com os mesmos arquivos, sem exigir um novo preenchimento.

### 3.8 `DELETE /api/v1/products/{produtoId}/images` — Remover imagem do produto

**Autenticação:** obrigatória; papel `SELLER`; titularidade verificada.

**Query:** `url=<URL exata da imagem>` (a mesma devolvida pelo detalhe do produto).

A resposta traz a lista atualizada de imagens, após a remoção do objeto do storage. O modal de edição do vendedor usa este endpoint para remover fotos e atualiza a galeria com a lista devolvida.

**`200 OK`**
```json
{
  "productId": "651f8a2b3c1d4e5f6a7b0001",
  "images": [
    "https://storage.minio.local/products/651f8a2b3c1d4e5f6a7b0001/frente.png"
  ]
}
```

Erros: `400` quando `url` não é informada; `404 PRODUCT_IMAGE_NOT_FOUND`; `401`; `403 SELLER_ROLE_REQUIRED`; `404 PRODUCT_NOT_FOUND`.

---

## 4. Favoritos

### 4.1 `GET /api/v1/users/me/favorites`

**Autenticação:** obrigatória.

**`200 OK`**
```json
{
  "content": [
    {
      "productId": "651f8a2b3c1d4e5f6a7b0001",
      "name": "Teclado Mecânico RGB",
      "price": 250.00,
      "isActive": true
    }
  ],
  "currentPage": 0,
  "pageSize": 20,
  "totalPages": 1,
  "totalElements": 1
}
```

A lista pertence exclusivamente ao usuário autenticado. A equipe deve decidir se produtos inativos permanecem visíveis na lista de favoritos; recomenda-se mantê-los identificáveis como indisponíveis em vez de apagar a relação automaticamente.

### 4.2 `PUT /api/v1/users/me/favorites/{productId}` — Favoritar

**Autenticação:** obrigatória.

O `PUT` é idempotente: chamar repetidamente não cria duplicatas.

**`204 No Content`** em sucesso.

Erros: `401`; `404 PRODUCT_NOT_FOUND`.

### 4.3 `DELETE /api/v1/users/me/favorites/{productId}` — Remover favorito

**Autenticação:** obrigatória.

**`204 No Content`** em sucesso. A equipe deve definir se remover um favorito inexistente também retorna `204` (recomendado para idempotência).

---

## 5. Carrinho

### 5.1 `GET /api/v1/cart` — Consultar carrinho ativo

**Autenticação:** obrigatória.

Se o usuário ainda não possuir carrinho, o servidor cria ou retorna um carrinho vazio, conforme a estratégia escolhida. Recomenda-se retornar um carrinho vazio para simplificar a interface.

**`200 OK`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b9999",
  "userId": "651f8a2b3c1d4e5f6a7b8c9d",
  "items": [
    {
      "productId": "651f8a2b3c1d4e5f6a7b0001",
      "nameProduct": "Teclado Mecânico RGB",
      "sellerId": "651f8a2b3c1d4e5f6a7b8c9d",
      "unitPrice": 250.00,
      "quantity": 2,
      "subtotal": 500.00
    }
  ],
  "totalPrice": 500.00
}
```

`unitPrice`, `subtotal` e `totalValue` são calculados pelo servidor. Os valores representam os preços vigentes no momento da consulta; o checkout revalida tudo.

### 5.2 `POST /api/v1/cart/items` — Adicionar item ou incrementar quantidade

**Autenticação:** obrigatória.

**Request**
```json
{
  "productId": "651f8a2b3c1d4e5f6a7b0001",
  "quantity": 1
}
```

Semântica: se o produto não estiver no carrinho, cria o item com a quantidade informada; se já estiver, soma a quantidade informada à quantidade existente. `quantidade` deve ser inteiro maior que zero.

**`200 OK`**: carrinho atualizado no mesmo formato de `GET /cart`.

Erros: `400`; `401`; `404 PRODUCT_NOT_FOUND`; `409 PRODUCT_UNAVAILABLE`, se inativo ou sem estoque. A validação do carrinho não reserva estoque; a disponibilidade definitiva é verificada no checkout.

### 5.3 `PATCH /api/v1/cart/items/{productId}` — Definir quantidade

**Autenticação:** obrigatória.

**Request**
```json
{
  "quantity": 3
}
```

Define a quantidade final, sem incrementar. A quantidade deve ser inteiro maior que zero. Para remover, usar `DELETE`.

**`200 OK`**: carrinho atualizado.

Erros: `400`; `401`; `404 ITEM_NOT_FOUND`.

### 5.4 `DELETE /api/v1/cart/items/{productId}` — Remover item

**Autenticação:** obrigatória.

Remove somente do carrinho do usuário autenticado.

**`204 No Content`** em sucesso. Recomenda-se que remover item já ausente também resulte em `204`.

---

## 6. Checkout e pedidos

### 6.1 `POST /api/v1/orders/checkout` — Finalizar compra simulada

**Autenticação:** obrigatória.

**Headers**
```http
Authorization: Bearer <token>
Idempotency-Key: 8a1d8d48-0f0e-4f8b-9f67-5b6a0c000001
Content-Type: application/json
```

A chave de idempotência é recomendada para evitar pedidos duplicados quando uma requisição é repetida. O servidor deve associar a chave ao usuário e ao resultado; reutilizar a mesma chave com conteúdo diferente retorna `409 IDEMPOTENCY_KEY_REUTILIZADA`. Se a equipe não implementar essa proteção no MVP, deve registrar explicitamente essa limitação.

**Request**
```json
{
  "paymentMethod": "CARTAO_CREDITO_MOCK"
}
```

Valores aceitos devem ser enumerados. Para o MVP, pode existir apenas `CREDIT_CARD_MOCK`.

#### Regras de processamento

1. Identificar o comprador pelo token.
2. Obter os itens do carrinho ativo; ignorar quaisquer preços enviados pelo cliente.
3. Validar existência, estado ativo e preço vigente de todos os produtos.
4. Validar estoque suficiente para todas as quantidades.
5. Executar a operação de forma atômica: se algum item falhar, não criar pedido confirmado nem decrementar parcialmente o estoque.
6. Registrar snapshots de nome, descrição, imagem, categoria, preço e vendedor de cada item.
7. Simular o pagamento e registrar explicitamente o resultado.
8. Se aprovado, decrementar o estoque de todos os itens e esvaziar o carrinho na mesma unidade transacional.
9. Retornar o pedido criado.

**Decisão de contrato adotada neste exemplo:** a simulação aprovada cria o pedido confirmado; uma falha de validação impede a conclusão. A equipe precisa definir como simular recusas e se uma recusa deve persistir como tentativa de pagamento ou pedido não confirmado.

**`201 Created`**
```json
{
  "id": "651f8a2b3c1d4e5f6a7b7777",
  "buyerId": "651f8a2b3c1d4e5f6a7b8c9d",
  "requestStatus": "CONFIRMED",
  "paymentStatus": "APPROVED",
  "simulatedPaymentMethod": "CREDIT_CARD_MOCK",
  "items": [
    {
      "productId": "651f8a2b3c1d4e5f6a7b0001",
      "buyerId": "651f8a2b3c1d4e5f6a7b8c9d",
      "productNameSnapshot": "Teclado Mecânico RGB",
      "productDescriptionSnapshot": "Teclado com switches mecânicos",
      "productImageUrlSnapshot": "https://cdn.example.com/teclado.png",
      "productCategorySnapshot": "Periféricos",
      "unitPriceSnapshot": 250.00,
      "quantity": 2,
      "subtotal": 500.00,
      "snapshottedAt": "2026-10-21T14:05:00Z"
    }
  ],
  "totalValue": 500.00,
  "createdAt": "2026-10-21T14:05:00Z"
}
```

`requestStatus` e `paymentStatus` são campos distintos. Valores possíveis devem ser definidos em enumerações documentadas. Para o fluxo mínimo:
- `requestStatus`: `CONFIRMED`.
- `paymentStatus`: `APPROVED`.

Se a equipe desejar registrar recusas, definir também os estados correspondentes antes de implementar.

#### Erros possíveis

**`400 Bad Request` — carrinho vazio**
```json
{
  "code": "EMPTY_CART",
  "message": "No items found in cart.",
  "timestamp": "2026-10-21T14:05:00Z",
  "path": "/api/v1/orders/checkout"
}
```

**`409 Conflict` — estoque insuficiente**
```json
{
  "code": "INSUFFICIENT_STOCK",
  "message": "One or more products have insufficient stock.",
  "details": [
    {
      "productId": "651f8a2b3c1d4e5f6a7b0001",
      "requested": 20,
      "available": 15
    }
  ],
  "timestamp": "2026-10-21T14:05:00Z",
  "path": "/api/v1/orders/checkout"
}
```

Outros erros: `401`; `409 INACTIVE_PRODUCT`; `409 ALTERED_PRICE`; `409 STOCK_CONFLICT`; `400 PAYMENT_METHOD_INVALID`.

Em caso de erro de checkout, o carrinho permanece intacto e nenhum estoque é decrementado. A persistência de tentativas de pagamento recusadas depende da decisão de domínio acima.

### 6.2 `GET /api/v1/orders` — Histórico do comprador

**Autenticação:** obrigatória.

Query params: `page`, `size`, `sort`; padrão recomendado `criadoEm,desc`.

O servidor retorna apenas pedidos do comprador autenticado.

**`200 OK`**
```json
{
  "content": [
    {
      "id": "651f8a2b3c1d4e5f6a7b7777",
      "requestStatus": "CONFIRMED",
      "paymentStatus": "APPROVED",
      "itens": [
        {
          "productId": "651f8a2b3c1d4e5f6a7b0001",
          "sellerId": "651f8a2b3c1d4e5f6a7b8c9d",
          "productNameSnapshot": "Teclado Mecânico RGB",
          "productDescriptionSnapshot": "Teclado com switches mecânicos",
          "productImageUrlSnapshot": "https://cdn.example.com/teclado.png",
          "productCategorySnapshot": "Periféricos",
          "unitPriceSnapshot": 250.00,
          "quantity": 2,
          "subtotal": 500.00,
          "snapshottedAt": "2026-10-21T14:05:00Z"
        }
      ],
      "totalPrice": 500.00,
      "createdAt": "2026-10-21T14:05:00Z"
    }
  ],
  "currentPage": 0,
  "pageSize": 20,
  "totalPages": 1,
  "totalElements": 1
}
```

### 6.3 `GET /api/v1/orders/{requestId}` — Detalhar pedido do comprador

**Autenticação:** obrigatória.

Retorna o mesmo formato de pedido usado no histórico. O servidor só permite acesso ao comprador proprietário do pedido. Para evitar revelar a existência de pedidos alheios, a política pode retornar `404` nesses casos.

Erros: `401`; `404 REQUEST_NOT_FOUND`.

### 6.4 `GET /api/v1/orders/seller` — Pedidos contendo itens do vendedor

**Autenticação:** obrigatória; papel `SELLER`.

Query params: `page`, `size`, `sort`; padrão `createdAt,desc`.

O endpoint retorna apenas itens pertencentes ao vendedor autenticado. Um pedido que contenha itens de vários vendedores pode aparecer na lista de cada vendedor, mas cada um vê somente seus próprios itens.

**`200 OK`**
```json
{
  "content": [
    {
      "requestId": "651f8a2b3c1d4e5f6a7b7777",
      "requestDate": "2026-10-21T14:05:00Z",
      "requestStatus": "CONFIRMED",
      "paymentStatus": "APROVED",
      "sellerItems": [
        {
          "productId": "651f8a2b3c1d4e5f6a7b0001",
          "productNameSnapshot": "Teclado Mecânico RGB",
          "productDescriptionSnapshot": "Teclado com switches mecânicos",
          "productImageUrlSnapshot": "https://cdn.example.com/teclado.png",
          "productCategorySnapshot": "Periféricos",
          "quantity": 2,
          "unitPriceSnapshot": 250.00,
          "subtotal": 500.00,
          "snapshottedAt": "2026-10-21T14:05:00Z"
        }
      ],
      "sellerSubtotal": 500.00
    }
  ],
  "currentPage": 0,
  "pageSize": 20,
  "totalPages": 1,
  "totalElements": 1
}
```

Não retornar itens de outros vendedores nem o total global do pedido se isso não for necessário. `compradorId` também deve ser omitido salvo necessidade funcional justificada.

---

## 7. Avaliações

Resumo por produto: `ratingAverage` (`0`-`5`, uma casa decimal; `null` quando não há avaliações) e `ratingCount` (inteiro) estão presentes no detalhe e nos `attributes` da listagem. O frontend renderiza estrelas com preenchimento parcial proporcional à média; `filter[minRating]` filtra pela média calculada, não por avaliações individuais.

### 7.1 `GET /api/v1/products/{productId}/reviews` — Listar avaliações

**Autenticação:** pública.

Query params: `page`, `size`, `sort`; padrão `createdAt,desc`.

**`200 OK`**
```json
{
  "content": [
    {
      "id": "651f8a2b3c1d4e5f6a7b8888",
      "productId": "651f8a2b3c1d4e5f6a7b0001",
      "author": {
        "id": "651f8a2b3c1d4e5f6a7b8c9d",
        "name": "João Silva"
      },
      "rate": 5,
      "comment": "Produto excelente.",
      "relevant": 3,
      "createdAt": "2026-10-21T14:10:00Z"
    }
  ],
  "currentPage": 0,
  "pageSize": 20,
  "totalPages": 1,
  "totalElements": 1
}
```

Nota obrigatória: inteiro de `1` a `5`, enviada como `nota` e devolvida como `rate` (compatibilidade com `rating`/`stars`). A média exibida no produto é calculada sobre todas as avaliações, arredondada para uma casa decimal; o card mostra a contagem de avaliações.

### 7.2 `POST /api/v1/products/{productId}/reviews` — Publicar avaliação

**Autenticação:** obrigatória.

**Request**
```json
{
  "nota": 5,
  "comment": "Produto excelente."
}
```

O backend deriva o autor da sessão e verifica se o usuário comprou o produto em pedido confirmado. Limites de tamanho do comentário e regra de quantidade de avaliações por comprador/produto devem ser definidos.

**`201 Created`**: retorna a avaliação no formato da listagem.

Erros: `400`; `401`; `404 PRODUCT_NOT_FOUND`; `409 PURCHASE_NOT_CONFIRMMED` ou `409 RATE_ALREADY_EXISTS`, conforme as regras aprovadas.

### 7.3 `PUT /api/v1/reviews/{reviewId}/relevance` — Marcar como relevante

**Autenticação:** obrigatória.

O `PUT` registra que o usuário autenticado considera a avaliação relevante. A relação usuário-avaliação deve ser única para evitar contagem duplicada. Chamadas repetidas não aumentam o contador novamente.

**`204 No Content`** em sucesso.

### 7.4 `DELETE /api/v1/reviews/{reviewId}/relevance` — Remover relevância

**Autenticação:** obrigatória.

Remove a marcação do usuário autenticado, caso exista.

**`204 No Content`** em sucesso.

---

## 8. Matriz de cobertura do plano

| Requisito | Contrato(s) |
|---|---|
| RN-001 — ID único | Cadastro de usuário |
| RN-002 — Autogestão de dados | `GET/PATCH /users/me` |
| RN-003 — Papel de vendedor | `POST /products` e autorização |
| RN-004/RN-011 — Propriedade do produto | `PUT/PATCH /products/{produtoId}` |
| RN-005 — Identidade server-side | Cadastro e atualização de produtos |
| RN-006/RN-007 — Titularidade e ID de produto | Contratos de produtos |
| RN-008/RN-009 — Preço e estoque válidos | Cadastro/atualização de produtos |
| RN-010 — Produto comprável | Listagem, carrinho e checkout |
| RN-012/RN-024 — Snapshot comercial | Checkout e pedidos |
| RN-013/RN-025 a RN-027 — Concorrência, atomicidade e estoque | Checkout |
| RN-014 a RN-020 — Carrinho | `/cart` e `/cart/items` |
| RN-021 — Revalidação no checkout | `/orders/checkout` |
| RN-022/RN-030 — Histórico e rastreabilidade | `/orders` |
| RN-023 — Pedido multi-vendedor | Checkout e `/orders/seller` |
| RN-028 — Pagamento simulado | Checkout e pedidos |
| RN-029 — Limpeza do carrinho | Checkout |
| US01/US02 — Usuários | `/users`, `/auth`, `/users/me` |
| US03/US04/US05 — Produtos | `/products` |
| US06 — Favoritos | `/users/me/favorites` |
| US07/US08 — Carrinho | `/cart` |
| US09/US10/US11 — Compras e pedidos | `/orders` |
| US12 — Avaliações | `/products/{produtoId}/reviews`, `/reviews/{reviewId}/relevance` |
