import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const apiDir = resolve(__dirname, "..");
const postmanDir = resolve(apiDir, "postman");
const insomniaDir = resolve(apiDir, "insomnia");

mkdirSync(postmanDir, { recursive: true });
mkdirSync(insomniaDir, { recursive: true });

const now = () => new Date().toISOString();

const status = (code) =>
  [
    `pm.test("Status ${code}", function () {`,
    `  pm.response.to.have.status(${code});`,
    "});",
  ].join("\n");

const pagination = [
  'pm.test("Resposta paginada", function () {',
  "  const json = pm.response.json();",
  '  pm.expect(json).to.have.property("content");',
  '  pm.expect(json).to.have.property("currentPage");',
  '  pm.expect(json).to.have.property("pageSize");',
  '  pm.expect(json).to.have.property("totalPages");',
  '  pm.expect(json).to.have.property("totalElements");',
  "});",
].join("\n");

const errorShape = [
  'pm.test("Erro padronizado", function () {',
  "  const json = pm.response.json();",
  '  pm.expect(json).to.have.property("code");',
  '  pm.expect(json).to.have.property("message");',
  '  pm.expect(json).to.have.property("timestamp");',
  '  pm.expect(json).to.have.property("path");',
  "});",
].join("\n");

const scripts = {
  registerPre: [
    "const runId = Date.now().toString();",
    'pm.environment.set("runId", runId);',
    'pm.environment.set("buyerEmail", "buyer+" + runId + "@example.com");',
    'pm.environment.set("productName", "Produto " + runId);',
  ].join("\n"),
  registerTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Usuario criado como CONSUMER", function () {',
    '  pm.expect(json.id).to.be.a("string");',
    '  pm.expect(json.role).to.eql("CONSUMER");',
    "});",
    'pm.environment.set("buyerId", json.id);',
  ].join("\n"),
  loginBuyerTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Token Bearer retornado", function () {',
    '  pm.expect(json.token).to.be.a("string");',
    '  pm.expect(json.token.length).to.be.greaterThan(0);',
    '  pm.expect(json.tipoToken).to.eql("Bearer");',
    '  pm.expect(json.expiresIn).to.be.a("string");',
    '  pm.expect(json.user).to.be.an("object");',
    "});",
    'pm.environment.set("buyerToken", json.token);',
    "if (json.user && json.user.id) {",
    '  pm.environment.set("buyerId", json.user.id);',
    "}",
  ].join("\n"),
  loginSellerTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Token Bearer retornado", function () {',
    '  pm.expect(json.token).to.be.a("string");',
    '  pm.expect(json.token.length).to.be.greaterThan(0);',
    '  pm.expect(json.tipoToken).to.eql("Bearer");',
    '  pm.expect(json.expiresIn).to.be.a("string");',
    '  pm.expect(json.user).to.be.an("object");',
    "});",
    'pm.environment.set("sellerToken", json.token);',
    "if (json.user && json.user.id) {",
    '  pm.environment.set("sellerId", json.user.id);',
    "}",
  ].join("\n"),
  meTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Perfil do comprador autenticado", function () {',
    '  pm.expect(json.email).to.eql(pm.variables.get("buyerEmail"));',
    "});",
  ].join("\n"),
  updateProfileTests: [
    status(200),
    'pm.test("Nome atualizado", function () {',
    '  pm.expect(pm.response.json().name).to.eql("Comprador Atualizado");',
    "});",
  ].join("\n"),
  productsListTests: [
    status(200),
    pagination,
    "const json = pm.response.json();",
    "if (!pm.variables.get(\"productId\") && json.content && json.content.length) {",
    '  pm.environment.set("productId", json.content[0].id);',
    "}",
  ].join("\n"),
  createProductTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Produto criado", function () {',
    '  pm.expect(json.id).to.be.a("string");',
    '  pm.expect(json.sellerId).to.be.a("string");',
    "});",
    'pm.environment.set("productId", json.id);',
    'pm.environment.set("sellerId", json.sellerId);',
  ].join("\n"),
  updateProductTests: [
    status(200),
    'pm.test("Produto substituido", function () {',
    "  pm.expect(pm.response.json().isActive).to.eql(true);",
    "});",
  ].join("\n"),
  cartTests: [
    status(200),
    'pm.test("Carrinho retornado", function () {',
    '  pm.expect(pm.response.json()).to.have.property("items");',
    "});",
  ].join("\n"),
  checkoutTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Pedido confirmado", function () {',
    '  pm.expect(json.id).to.be.a("string");',
    '  pm.expect(json.requestStatus).to.be.a("string");',
    '  pm.expect(json.paymentStatus).to.be.a("string");',
    '  pm.expect(json.items).to.be.an("array");',
    "});",
    'pm.environment.set("orderId", json.id);',
  ].join("\n"),
  createReviewTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Avaliacao criada", function () {',
    '  pm.expect(json.id).to.be.a("string");',
    '  pm.expect(json.rate).to.be.a("number");',
    "});",
    'pm.environment.set("reviewId", json.id);',
  ].join("\n"),
  inactivateTests: [
    status(200),
    'pm.test("Produto inativado", function () {',
    "  pm.expect(pm.response.json().isActive).to.eql(false);",
    "});",
  ].join("\n"),
  noTokenTests: [status(401), errorShape].join("\n"),
  invalidTokenTests: [status(401), errorShape].join("\n"),
  forbiddenTests: [status(403), errorShape].join("\n"),
  notFoundTests: [status(404), errorShape].join("\n"),
  conflictTests: [status(409), errorShape].join("\n"),
  validationTests: [
    status(400),
    "const json = pm.response.json();",
    'pm.test("Erro de validacao", function () {',
    '  pm.expect(json.code).to.eql("VALIDATION_ERROR");',
    "});",
  ].join("\n"),
};

const insomniaScripts = {
  registerPre: [
    "const runId = Date.now().toString();",
    'insomnia.environment.set("runId", runId);',
    'insomnia.environment.set("buyerEmail", "buyer+" + runId + "@example.com");',
    'insomnia.environment.set("productName", "Produto " + runId);',
  ].join("\n"),
  registerAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("buyerId", json.id);',
  ].join("\n"),
  loginBuyerAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("buyerToken", json.token);',
    "if (json.user && json.user.id) {",
    '  insomnia.environment.set("buyerId", json.user.id);',
    "}",
  ].join("\n"),
  loginSellerAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("sellerToken", json.token);',
    "if (json.user && json.user.id) {",
    '  insomnia.environment.set("sellerId", json.user.id);',
    "}",
  ].join("\n"),
  productsListAfter: [
    "const json = await insomnia.response.json();",
    "if (!insomnia.environment.get(\"productId\") && json.content && json.content.length) {",
    '  insomnia.environment.set("productId", json.content[0].id);',
    "}",
  ].join("\n"),
  createProductAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("productId", json.id);',
    'insomnia.environment.set("sellerId", json.sellerId);',
  ].join("\n"),
  checkoutAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("orderId", json.id);',
  ].join("\n"),
  createReviewAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("reviewId", json.id);',
  ].join("\n"),
};

const pageQuery = [
  { key: "page", value: "{{page}}", description: "Pagina (inicia em 0)" },
  { key: "size", value: "{{size}}", description: "Tamanho da pagina (max 100)" },
];

const folders = [
  {
    name: "00 - Preparacao e Auth",
    description:
      "Cadastro do comprador e login dos usuarios comprador e vendedor. Captura os tokens usados nas demais pastas.",
    requests: [
      {
        name: "Cadastrar comprador",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description:
          "Publico. Gera e-mail unico por execucao e salva buyerId. O cadastro sempre cria papel CONSUMER. Executar antes dos logins.",
        body: { name: "{{buyerName}}", email: "{{buyerEmail}}", password: "{{buyerPassword}}" },
        postmanPreRequest: scripts.registerPre,
        postmanTests: scripts.registerTests,
        insomniaPreRequest: insomniaScripts.registerPre,
        insomniaAfterResponse: insomniaScripts.registerAfter,
      },
      {
        name: "Login comprador",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description: "Publico. Salva buyerToken e buyerId nas variaveis.",
        body: { email: "{{buyerEmail}}", password: "{{buyerPassword}}" },
        postmanTests: scripts.loginBuyerTests,
        insomniaAfterResponse: insomniaScripts.loginBuyerAfter,
      },
      {
        name: "Login vendedor",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description:
          "Publico. Requer um usuario com papel SELLER previamente semeado. Salva sellerToken e sellerId.",
        body: { email: "{{sellerEmail}}", password: "{{sellerPassword}}" },
        postmanTests: scripts.loginSellerTests,
        insomniaAfterResponse: insomniaScripts.loginSellerAfter,
      },
    ],
  },
  {
    name: "01 - Usuarios",
    description: "Manutencao do perfil do usuario autenticado.",
    requests: [
      {
        name: "Meu perfil",
        method: "GET",
        path: "/v1/users/me",
        auth: "buyer",
        description: "Autenticado. Consulta o perfil do comprador.",
        postmanTests: scripts.meTests,
      },
      {
        name: "Atualizar perfil",
        method: "PATCH",
        path: "/v1/users/me",
        auth: "buyer",
        description: "Autenticado. Atualiza o nome do comprador.",
        body: { name: "Comprador Atualizado" },
        postmanTests: scripts.updateProfileTests,
      },
      {
        name: "Atualizar senha",
        method: "PATCH",
        path: "/v1/users/me/password",
        auth: "buyer",
        description:
          "Autenticado. Altera a senha do comprador. Executar de forma consciente: se rodar Login sem Cadastrar depois, use a senha nova.",
        body: { password: "NovaSenha@123" },
        postmanTests: status(200),
      },
    ],
  },
  {
    name: "02 - Produtos",
    description: "Catalogo publico e gestao de produtos pelo vendedor autenticado.",
    requests: [
      {
        name: "Listar/buscar produtos",
        method: "GET",
        path: "/v1/products",
        auth: "none",
        description: "Publico. Lista produtos ativos com estoque maior que zero.",
        query: [
          { key: "search", value: "", description: "Busca textual" },
          { key: "sellerId", value: "{{sellerId}}", description: "Filtro por vendedor" },
          ...pageQuery,
          { key: "sort", value: "name,asc", description: "Ordenacao" },
        ],
        postmanTests: scripts.productsListTests,
        insomniaAfterResponse: insomniaScripts.productsListAfter,
      },
      {
        name: "Detalhar produto",
        method: "GET",
        path: "/v1/products/{{productId}}",
        auth: "none",
        description: "Publico. Detalha o produto criado na pasta anterior.",
        postmanTests: status(200),
      },
      {
        name: "Criar produto",
        method: "POST",
        path: "/v1/products",
        auth: "seller",
        description: "Requer SELLER. Salva productId e sellerId.",
        body: {
          name: "{{productName}}",
          description: "Produto de teste",
          price: 99.9,
          stock: 10,
        },
        postmanTests: scripts.createProductTests,
        insomniaAfterResponse: insomniaScripts.createProductAfter,
      },
      {
        name: "Substituir produto (PUT)",
        method: "PUT",
        path: "/v1/products/{{productId}}",
        auth: "seller",
        description: "Requer SELLER. Substitui todos os campos comerciais.",
        body: {
          name: "{{productName}} atualizado",
          description: "Produto de teste atualizado",
          price: 89.9,
          stock: 8,
          isActive: true,
        },
        postmanTests: scripts.updateProductTests,
      },
      {
        name: "Atualizar parcial (PATCH)",
        method: "PATCH",
        path: "/v1/products/{{productId}}",
        auth: "seller",
        description: "Requer SELLER. Atualiza apenas o preco.",
        body: { price: 79.9 },
        postmanTests: status(200),
      },
    ],
  },
  {
    name: "03 - Favoritos",
    description: "Produtos favoritos do comprador autenticado.",
    requests: [
      {
        name: "Listar favoritos",
        method: "GET",
        path: "/v1/users/me/favorites",
        auth: "buyer",
        description: "Autenticado. Lista favoritos com paginacao.",
        query: pageQuery,
        postmanTests: [status(200), pagination].join("\n"),
      },
      {
        name: "Favoritar produto",
        method: "PUT",
        path: "/v1/users/me/favorites/{{productId}}",
        auth: "buyer",
        description: "Autenticado e idempotente.",
        postmanTests: status(204),
      },
    ],
  },
  {
    name: "04 - Carrinho",
    description: "Carrinho do comprador autenticado. O DELETE fica na pasta 08 - Cleanup.",
    requests: [
      {
        name: "Consultar carrinho",
        method: "GET",
        path: "/v1/cart",
        auth: "buyer",
        description: "Autenticado. Retorna o carrinho ativo.",
        postmanTests: scripts.cartTests,
      },
      {
        name: "Adicionar/incrementar item",
        method: "POST",
        path: "/v1/cart/items",
        auth: "buyer",
        description: "Autenticado. Adiciona item ou incrementa a quantidade.",
        body: { productId: "{{productId}}", quantity: 2 },
        postmanTests: status(200),
      },
      {
        name: "Definir quantidade",
        method: "PATCH",
        path: "/v1/cart/items/{{productId}}",
        auth: "buyer",
        description: "Autenticado. Define a quantidade final do item.",
        body: { quantity: 3 },
        postmanTests: status(200),
      },
    ],
  },
  {
    name: "05 - Pedidos",
    description: "Checkout simulado e consulta de pedidos do comprador e do vendedor.",
    requests: [
      {
        name: "Checkout",
        method: "POST",
        path: "/v1/orders/checkout",
        auth: "buyer",
        description:
          "Autenticado. Exige itens no carrinho. Salva orderId. Retorna 201.",
        body: { paymentMethod: "{{paymentMethod}}" },
        postmanTests: scripts.checkoutTests,
        insomniaAfterResponse: insomniaScripts.checkoutAfter,
      },
      {
        name: "Historico do comprador",
        method: "GET",
        path: "/v1/orders",
        auth: "buyer",
        description: "Autenticado. Lista pedidos do comprador com paginacao.",
        query: pageQuery,
        postmanTests: [status(200), pagination].join("\n"),
      },
      {
        name: "Detalhar pedido",
        method: "GET",
        path: "/v1/orders/{{orderId}}",
        auth: "buyer",
        description: "Autenticado. Detalha o pedido criado no checkout.",
        postmanTests: status(200),
      },
      {
        name: "Pedidos do vendedor",
        method: "GET",
        path: "/v1/orders/seller",
        auth: "seller",
        description: "Requer SELLER. Lista pedidos contendo itens do vendedor.",
        query: pageQuery,
        postmanTests: [status(200), pagination].join("\n"),
      },
    ],
  },
  {
    name: "06 - Avaliacoes",
    description: "Avaliacoes publicas e votos de relevancia do comprador autenticado.",
    requests: [
      {
        name: "Listar avaliacoes",
        method: "GET",
        path: "/v1/products/{{productId}}/reviews",
        auth: "none",
        description: "Publico. Lista avaliacoes do produto com paginacao.",
        query: pageQuery,
        postmanTests: [status(200), pagination].join("\n"),
      },
      {
        name: "Publicar avaliacao",
        method: "POST",
        path: "/v1/products/{{productId}}/reviews",
        auth: "buyer",
        description:
          "Autenticado. Requer pedido confirmado do comprador para o produto. Salva reviewId.",
        body: { nota: 5, comment: "Otimo produto" },
        postmanTests: scripts.createReviewTests,
        insomniaAfterResponse: insomniaScripts.createReviewAfter,
      },
      {
        name: "Marcar como relevante",
        method: "PUT",
        path: "/v1/reviews/{{reviewId}}/relevance",
        auth: "buyer",
        description: "Autenticado e idempotente.",
        postmanTests: status(204),
      },
    ],
  },
  {
    name: "07 - Cenarios negativos",
    description: "Contratos de erro: autenticacao, autorizacao, validacao e conflito.",
    requests: [
      {
        name: "Sem token",
        method: "GET",
        path: "/v1/cart",
        auth: "none",
        description: "Espera 401 e corpo de erro padronizado.",
        postmanTests: scripts.noTokenTests,
      },
      {
        name: "Token invalido",
        method: "GET",
        path: "/v1/users/me",
        auth: "invalid",
        description: "Espera 401 e corpo de erro padronizado.",
        postmanTests: scripts.invalidTokenTests,
      },
      {
        name: "Consumer em rota de vendedor",
        method: "POST",
        path: "/v1/products",
        auth: "buyer",
        description: "Espera 403 ao tentar criar produto com token de CONSUMER.",
        body: { name: "Produto proibido", price: 10, stock: 1 },
        postmanTests: scripts.forbiddenTests,
      },
      {
        name: "Produto inexistente",
        method: "GET",
        path: "/v1/products/produto-inexistente",
        auth: "none",
        description: "Espera 404 apos a implementacao do ProductService.",
        postmanTests: scripts.notFoundTests,
      },
      {
        name: "E-mail duplicado",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description: "Espera 409 usando o e-mail cadastrado na pasta 01.",
        body: { name: "Duplicado", email: "{{buyerEmail}}", password: "{{buyerPassword}}" },
        postmanTests: scripts.conflictTests,
      },
      {
        name: "Payload invalido",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description: "Espera 400 VALIDATION_ERROR.",
        body: { name: "A", email: "invalido", password: "123" },
        postmanTests: scripts.validationTests,
      },
    ],
  },
  {
    name: "08 - Cleanup",
    description:
      "Requisicoes destrutivas ao final da execucao: removem itens, favoritos, relevancia e inativam o produto.",
    requests: [
      {
        name: "Remover item do carrinho",
        method: "DELETE",
        path: "/v1/cart/items/{{productId}}",
        auth: "buyer",
        description: "Autenticado. Espera 204.",
        postmanTests: status(204),
      },
      {
        name: "Remover favorito",
        method: "DELETE",
        path: "/v1/users/me/favorites/{{productId}}",
        auth: "buyer",
        description: "Autenticado. Espera 204.",
        postmanTests: status(204),
      },
      {
        name: "Remover relevancia",
        method: "DELETE",
        path: "/v1/reviews/{{reviewId}}/relevance",
        auth: "buyer",
        description: "Autenticado. Espera 204.",
        postmanTests: status(204),
      },
      {
        name: "Inativar produto",
        method: "PATCH",
        path: "/v1/products/{{productId}}",
        auth: "seller",
        description: "Requer SELLER. Espera 200 com isActive false.",
        body: { isActive: false },
        postmanTests: scripts.inactivateTests,
      },
    ],
  },
];

const collectionVariables = {
  baseUrl: "http://localhost:8080/api",
  buyerName: "Comprador Teste",
  buyerEmail: "buyer@example.com",
  buyerPassword: "Senha@123",
  sellerName: "Vendedor Teste",
  sellerEmail: "seller@example.com",
  sellerPassword: "Senha@123",
  buyerToken: "",
  sellerToken: "",
  buyerId: "",
  sellerId: "",
  productId: "",
  reviewId: "",
  orderId: "",
  runId: "",
  productName: "Produto Teste",
  page: "0",
  size: "20",
  paymentMethod: "CARTAO_CREDITO_MOCK",
  invalidToken: "token-invalido",
};

const toInsomniaTemplate = (value) =>
  String(value).replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_, name) => `{{ _.${name} }}`,
  );

const postmanUrl = (request) => {
  const queryString = (request.query || [])
    .map((query) => `${query.key}=${query.value}`)
    .join("&");
  const raw = `{{baseUrl}}${request.path}${queryString ? `?${queryString}` : ""}`;
  const url = { raw };

  if (request.query && request.query.length > 0) {
    url.query = request.query.map((query) => ({
      key: query.key,
      value: query.value,
      description: query.description || "",
    }));
  }

  return url;
};

const postmanEvent = (listen, code) => ({
  listen,
  script: {
    type: "text/javascript",
    exec: code.split("\n"),
  },
});

const postmanRequest = (request) => {
  const item = {
    name: request.name,
    request: {
      method: request.method,
      header: request.body
        ? [{ key: "Content-Type", value: "application/json" }]
        : [],
      url: postmanUrl(request),
      description: request.description || "",
    },
    response: [],
  };

  if (request.body) {
    item.request.body = {
      mode: "raw",
      raw: JSON.stringify(request.body, null, 2),
      options: { raw: { language: "json" } },
    };
  }

  if (request.auth === "seller") {
    item.request.auth = {
      type: "bearer",
      bearer: [{ key: "token", value: "{{sellerToken}}", type: "string" }],
    };
  } else if (request.auth === "none") {
    item.request.auth = { type: "noauth" };
  } else if (request.auth === "invalid") {
    item.request.auth = {
      type: "bearer",
      bearer: [{ key: "token", value: "{{invalidToken}}", type: "string" }],
    };
  }

  const events = [];
  if (request.postmanPreRequest) {
    events.push(postmanEvent("prerequest", request.postmanPreRequest));
  }
  if (request.postmanTests) {
    events.push(postmanEvent("test", request.postmanTests));
  }
  if (events.length > 0) {
    item.event = events;
  }

  return item;
};

const postmanCollection = {
  info: {
    _postman_id: "5f2c1e9a-7b3d-4c8e-9a1f-2d6b8c4e0a11",
    name: "Capstone Marketplace API",
    description:
      "Colecao completa dos endpoints do Capstone Marketplace. Fonte canonica: este arquivo e gerado por docs/api/scripts/generate-collections.mjs. Consulte docs/api/README.md para seed do vendedor e ordem de execucao.",
    schema:
      "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  item: folders.map((folder) => ({
    name: folder.name,
    description: folder.description || "",
    item: folder.requests.map(postmanRequest),
  })),
  auth: {
    type: "bearer",
    bearer: [{ key: "token", value: "{{buyerToken}}", type: "string" }],
  },
  variable: Object.entries(collectionVariables).map(([key, value]) => ({
    key,
    value,
    type: "string",
  })),
};

const postmanEnvironment = (name, id, overrides = {}) => ({
  id,
  name,
  values: Object.entries({ ...collectionVariables, ...overrides }).map(
    ([key, value]) => ({
      key,
      value: String(value),
      type: "default",
      enabled: true,
    }),
  ),
  _postman_variable_scope: "environment",
  _postman_exported_at: now(),
  _postman_exported_using: "Capstone Marketplace collection generator",
});

const workspace = {
  _id: "wrk_capstone_marketplace",
  parentId: null,
  modified: Date.now(),
  created: Date.now(),
  name: "Capstone Marketplace API",
  description:
    "Colecao Insomnia gerada a partir da colecao Postman. Use o ambiente Local. Consulte docs/api/README.md.",
  scope: "collection",
  _type: "workspace",
};

const insomniaGroup = (folder, index) => ({
  _id: `fld_${String(index).padStart(2, "0")}`,
  parentId: workspace._id,
  modified: Date.now(),
  created: Date.now(),
  name: folder.name,
  description: folder.description || "",
  environment: {},
  environmentPropertyOrder: null,
  metaSortKey: index * 100,
  _type: "request_group",
});

const insomniaRequest = (request, folderId, index) => {
  const authentication =
    request.auth === "none"
      ? {}
      : {
          type: "bearer",
          token:
            request.auth === "seller"
              ? "{{ _.sellerToken }}"
              : request.auth === "invalid"
                ? "{{ _.invalidToken }}"
                : "{{ _.buyerToken }}",
          prefix: "",
        };

  return {
    _id: `req_${String(index).padStart(3, "0")}`,
    parentId: folderId,
    modified: Date.now(),
    created: Date.now(),
    url: toInsomniaTemplate(`{{baseUrl}}${request.path}`),
    name: request.name,
    description: request.description || "",
    method: request.method,
    body: request.body
      ? {
          mimeType: "application/json",
          text: toInsomniaTemplate(JSON.stringify(request.body, null, 2)),
        }
      : {},
    parameters: (request.query || []).map((query, queryIndex) => ({
      id: `pair_${String(index).padStart(3, "0")}_${queryIndex}`,
      name: query.key,
      value: toInsomniaTemplate(query.value),
      disabled: false,
    })),
    headers: request.body
      ? [
          {
            name: "Content-Type",
            value: "application/json",
            id: `pair_h_${String(index).padStart(3, "0")}`,
          },
        ]
      : [],
    authentication,
    metaSortKey: index * 100,
    isPrivate: false,
    settingStoreCookies: true,
    settingSendCookies: true,
    settingDisableRenderRequestBody: false,
    settingEncodeUrl: true,
    settingRebuildPath: true,
    settingFollowRedirects: "global",
    preRequestScript: request.insomniaPreRequest || "",
    afterResponseScript: request.insomniaAfterResponse || "",
    _type: "request",
  };
};

const insomniaEnvironment = {
  _id: "env_capstone_local",
  parentId: workspace._id,
  modified: Date.now(),
  created: Date.now(),
  name: "Local",
  data: { ...collectionVariables },
  dataPropertyOrder: null,
  color: null,
  isPrivate: false,
  metaSortKey: 0,
  _type: "environment",
};

const insomniaResources = [workspace, insomniaEnvironment];

folders.forEach((folder, folderIndex) => {
  const group = insomniaGroup(folder, folderIndex);
  insomniaResources.push(group);
  folder.requests.forEach((request, requestIndex) => {
    const globalIndex = folderIndex * 100 + requestIndex;
    insomniaResources.push(
      insomniaRequest(request, group._id, globalIndex),
    );
  });
});

const insomniaExport = {
  _type: "export",
  __export_format: 4,
  __export_date: now(),
  __export_source: "insomnia.desktop.app:capstone-marketplace-generator",
  resources: insomniaResources,
};

writeFileSync(
  resolve(postmanDir, "Capstone-Marketplace.postman_collection.json"),
  `${JSON.stringify(postmanCollection, null, 2)}\n`,
);
writeFileSync(
  resolve(postmanDir, "Capstone-Marketplace-Local.postman_environment.json"),
  `${JSON.stringify(
    postmanEnvironment(
      "Capstone Marketplace - Local",
      "a1b2c3d4-0000-4000-8000-000000000001",
    ),
    null,
    2,
  )}\n`,
);
writeFileSync(
  resolve(postmanDir, "Capstone-Marketplace-CI.postman_environment.json"),
  `${JSON.stringify(
    postmanEnvironment(
      "Capstone Marketplace - CI",
      "a1b2c3d4-0000-4000-8000-000000000002",
      { buyerEmail: "buyer-ci@example.com", sellerEmail: "seller-ci@example.com" },
    ),
    null,
    2,
  )}\n`,
);
writeFileSync(
  resolve(insomniaDir, "Capstone-Marketplace.insomnia.json"),
  `${JSON.stringify(insomniaExport, null, 2)}\n`,
);

console.log("Colecoes geradas em docs/api/postman e docs/api/insomnia.");
