import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";

const __dirname = dirname(fileURLToPath(import.meta.url));
const apiDir = resolve(__dirname, "..");
const postmanDir = resolve(apiDir, "postman");
const insomniaDir = resolve(apiDir, "insomnia");

mkdirSync(postmanDir, { recursive: true });
mkdirSync(insomniaDir, { recursive: true });

const now = () => new Date().toISOString();

const writeJson = async (file, value) => {
  const config = await prettier.resolveConfig(file);
  const json = `${JSON.stringify(value, null, 2)}\n`;
  const formatted = await prettier.format(json, { ...config, filepath: file });
  writeFileSync(file, formatted);
};

const status = (code) =>
  [`pm.test("Status ${code}", function () {`, `  pm.response.to.have.status(${code});`, "});"].join(
    "\n",
  );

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

const jsonApiPagination = [
  'pm.test("Resposta JSON:API paginada", function () {',
  "  const json = pm.response.json();",
  '  pm.expect(json).to.have.property("data").that.is.an("array");',
  '  pm.expect(json).to.have.property("meta").that.is.an("object");',
  '  pm.expect(json.meta).to.have.property("totalItems");',
  '  pm.expect(json.meta).to.have.property("totalPages");',
  '  pm.expect(json.meta).to.have.property("currentPage");',
  '  pm.expect(json.meta).to.have.property("pageSize");',
  '  pm.expect(json).to.have.property("links").that.is.an("object");',
  "});",
].join("\n");

const jsonApiErrorShape = [
  'pm.test("Erro JSON:API padronizado", function () {',
  "  const json = pm.response.json();",
  '  pm.expect(json).to.have.property("errors").that.is.an("array");',
  '  pm.expect(json.errors[0]).to.have.property("status");',
  '  pm.expect(json.errors[0]).to.have.property("title");',
  '  pm.expect(json.errors[0]).to.have.property("detail");',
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
    "  pm.expect(json.token.length).to.be.greaterThan(0);",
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
    "  pm.expect(json.token.length).to.be.greaterThan(0);",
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
    jsonApiPagination,
    "const json = pm.response.json();",
    'pm.test("Produto com dados de avaliacao", function () {',
    "  if (json.data.length) {",
    '    pm.expect(json.data[0].attributes.ratingCount).to.be.a("number");',
    "    if (json.data[0].attributes.ratingAverage !== undefined) {",
    '      pm.expect(json.data[0].attributes.ratingAverage).to.be.a("number");',
    "    }",
    "  }",
    "});",
    'if (!pm.variables.get("productId") && json.data && json.data.length) {',
    '  pm.environment.set("productId", json.data[0].id);',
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
  jsonApiInvalidQueryTests: [status(400), jsonApiErrorShape].join("\n"),
  forbiddenAdminTests: [
    status(403),
    errorShape,
    'pm.test("Motivo ADMIN_ROLE_REQUIRED", function () {',
    '  pm.expect(pm.response.json().code).to.eql("ADMIN_ROLE_REQUIRED");',
    "});",
  ].join("\n"),
  alreadyReviewedTests: [
    status(409),
    errorShape,
    'pm.test("Solicitacao ja revisada", function () {',
    '  pm.expect(pm.response.json().code).to.eql("SELLER_APPLICATION_ALREADY_REVIEWED");',
    "});",
  ].join("\n"),
  loginAdminTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Token ADMIN retornado", function () {',
    '  pm.expect(json.token).to.be.a("string");',
    '  pm.expect(json.tipoToken).to.eql("Bearer");',
    '  pm.expect(json.user.role).to.eql("ADMIN");',
    "});",
    'pm.environment.set("adminToken", json.token);',
  ].join("\n"),
  loginApplicantTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Token do solicitante retornado", function () {',
    '  pm.expect(json.token).to.be.a("string");',
    '  pm.expect(json.user.role).to.eql("CONSUMER");',
    "});",
    'pm.environment.set("applicantToken", json.token);',
    "if (json.user && json.user.id) {",
    '  pm.environment.set("applicantId", json.user.id);',
    "}",
  ].join("\n"),
  loginRejectedApplicantTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.environment.set("rejectedToken", json.token);',
    "if (json.user && json.user.id) {",
    '  pm.environment.set("rejectedUserId", json.user.id);',
    "}",
  ].join("\n"),
  loginNewSellerTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Solicitante promovido a SELLER", function () {',
    '  pm.expect(json.user.role).to.eql("SELLER");',
    "});",
    'pm.environment.set("newSellerToken", json.token);',
  ].join("\n"),
  registerApplicantPre: [
    "const runId = Date.now().toString();",
    'pm.environment.set("runId", runId);',
    'pm.environment.set("applicantEmail", "applicant+" + runId + "@example.com");',
    'pm.environment.set("categoryName", "Categoria " + runId);',
  ].join("\n"),
  registerApplicantTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Solicitante criado como CONSUMER", function () {',
    '  pm.expect(json.role).to.eql("CONSUMER");',
    "});",
    'pm.environment.set("applicantId", json.id);',
  ].join("\n"),
  registerRejectedPre: [
    "const runId = Date.now().toString();",
    'pm.environment.set("rejectedEmail", "rejected+" + runId + "@example.com");',
  ].join("\n"),
  registerRejectedTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.environment.set("rejectedUserId", json.id);',
  ].join("\n"),
  createApplicationTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Solicitacao pendente", function () {',
    '  pm.expect(json.status).to.eql("PENDING");',
    '  pm.expect(json.storeName).to.be.a("string");',
    "});",
    'pm.environment.set("applicationId", json.id);',
  ].join("\n"),
  createRejectedApplicationTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.environment.set("rejectedApplicationId", json.id);',
  ].join("\n"),
  myApplicationTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Minha solicitacao pendente", function () {',
    '  pm.expect(json.id).to.eql(pm.variables.get("applicationId"));',
    '  pm.expect(json.status).to.eql("PENDING");',
    "});",
  ].join("\n"),
  myApprovedApplicationTests: [
    status(200),
    'pm.test("Solicitacao aprovada", function () {',
    '  pm.expect(pm.response.json().status).to.eql("APPROVED");',
    "});",
  ].join("\n"),
  applicationsListTests: [status(200), pagination].join("\n"),
  approveTests: [
    status(200),
    'pm.test("Solicitacao aprovada", function () {',
    '  pm.expect(pm.response.json().status).to.eql("APPROVED");',
    "});",
  ].join("\n"),
  rejectTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Solicitacao rejeitada com motivo", function () {',
    '  pm.expect(json.status).to.eql("REJECTED");',
    '  pm.expect(json.rejectionReason).to.eql("Documentacao incompleta");',
    "});",
  ].join("\n"),
  categoriesTests: [
    status(200),
    'pm.test("Categorias seedadas", function () {',
    "  const json = pm.response.json();",
    '  pm.expect(json).to.be.an("array");',
    "  pm.expect(json.length).to.be.greaterThan(0);",
    "});",
  ].join("\n"),
  createCategoryTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Categoria criada", function () {',
    '  pm.expect(json.id).to.be.a("string");',
    '  pm.expect(json.slug).to.be.a("string");',
    "});",
  ].join("\n"),
  productDetailTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Detalhe com avaliacao agregada", function () {',
    '  pm.expect(json.seller).to.be.an("object");',
    '  pm.expect(json.ratingCount).to.be.a("number");',
    "  if (json.ratingAverage !== undefined) {",
    '    pm.expect(json.ratingAverage).to.be.a("number");',
    "  }",
    "});",
  ].join("\n"),
  uploadImagesTests: [
    status(201),
    "const json = pm.response.json();",
    'pm.test("Imagem enviada", function () {',
    '  pm.expect(json.images).to.be.an("array");',
    "  pm.expect(json.images.length).to.be.greaterThan(0);",
    "});",
    'pm.environment.set("imageUrl", json.images[0]);',
  ].join("\n"),
  sellerOrderDetailTests: [
    status(200),
    "const json = pm.response.json();",
    'pm.test("Detalhe isolado do vendedor", function () {',
    '  pm.expect(json.requestId).to.eql(pm.variables.get("orderId"));',
    '  pm.expect(json.sellerItems).to.be.an("array");',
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
    'if (!insomnia.environment.get("productId") && json.data && json.data.length) {',
    '  insomnia.environment.set("productId", json.data[0].id);',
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
  loginAdminAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("adminToken", json.token);',
  ].join("\n"),
  loginApplicantAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("applicantToken", json.token);',
    "if (json.user && json.user.id) {",
    '  insomnia.environment.set("applicantId", json.user.id);',
    "}",
  ].join("\n"),
  loginRejectedApplicantAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("rejectedToken", json.token);',
    "if (json.user && json.user.id) {",
    '  insomnia.environment.set("rejectedUserId", json.user.id);',
    "}",
  ].join("\n"),
  registerApplicantAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("applicantId", json.id);',
  ].join("\n"),
  registerRejectedAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("rejectedUserId", json.id);',
  ].join("\n"),
  createApplicationAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("applicationId", json.id);',
  ].join("\n"),
  createRejectedApplicationAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("rejectedApplicationId", json.id);',
  ].join("\n"),
  uploadImagesAfter: [
    "const json = await insomnia.response.json();",
    "if (json.images && json.images.length) {",
    '  insomnia.environment.set("imageUrl", json.images[0]);',
    "}",
  ].join("\n"),
  createCategoryAfter: [
    "const json = await insomnia.response.json();",
    'insomnia.environment.set("categoryId", json.id);',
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
      {
        name: "Login administrador",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description:
          "Publico. Requer o ADMIN semeado pelo perfil dev ou por ADMIN_EMAIL/ADMIN_PASSWORD. Salva adminToken.",
        body: { email: "{{adminEmail}}", password: "{{adminPassword}}" },
        postmanTests: scripts.loginAdminTests,
        insomniaAfterResponse: insomniaScripts.loginAdminAfter,
      },
    ],
  },
  {
    name: "01 - Solicitacoes e Admin",
    description:
      "Fluxo completo de solicitacao de vendedor, aprovacao/rejeicao ADMIN e categorias.",
    requests: [
      {
        name: "Cadastrar solicitante",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description: "Publico. Gera e-mail unico para o solicitante aprovado.",
        body: {
          name: "{{applicantName}}",
          email: "{{applicantEmail}}",
          password: "{{applicantPassword}}",
        },
        postmanPreRequest: scripts.registerApplicantPre,
        postmanTests: scripts.registerApplicantTests,
        insomniaPreRequest: insomniaScripts.registerPre,
        insomniaAfterResponse: insomniaScripts.registerApplicantAfter,
      },
      {
        name: "Login solicitante",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description: "Publico. Salva applicantToken e applicantId.",
        body: { email: "{{applicantEmail}}", password: "{{applicantPassword}}" },
        postmanTests: scripts.loginApplicantTests,
        insomniaAfterResponse: insomniaScripts.loginApplicantAfter,
      },
      {
        name: "Solicitar papel de vendedor",
        method: "POST",
        path: "/v1/seller-applications",
        auth: "applicant",
        description: "Autenticado. Cria solicitacao PENDING e salva applicationId.",
        body: {
          storeName: "Loja {{runId}}",
          description: "Solicitacao automatizada via Newman",
        },
        postmanTests: scripts.createApplicationTests,
        insomniaAfterResponse: insomniaScripts.createApplicationAfter,
      },
      {
        name: "Minha solicitacao",
        method: "GET",
        path: "/v1/seller-applications/me",
        auth: "applicant",
        description: "Autenticado. Confirma a solicitacao PENDING do solicitante.",
        postmanTests: scripts.myApplicationTests,
      },
      {
        name: "Cadastrar solicitante (rejeicao)",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description: "Publico. Gera e-mail unico para a solicitacao que sera rejeitada.",
        body: {
          name: "Solicitante Rejeitado",
          email: "{{rejectedEmail}}",
          password: "{{rejectedPassword}}",
        },
        postmanPreRequest: scripts.registerRejectedPre,
        postmanTests: scripts.registerRejectedTests,
        insomniaPreRequest: insomniaScripts.registerPre,
        insomniaAfterResponse: insomniaScripts.registerRejectedAfter,
      },
      {
        name: "Login solicitante (rejeicao)",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description: "Publico. Salva rejectedToken.",
        body: { email: "{{rejectedEmail}}", password: "{{rejectedPassword}}" },
        postmanTests: scripts.loginRejectedApplicantTests,
        insomniaAfterResponse: insomniaScripts.loginRejectedApplicantAfter,
      },
      {
        name: "Solicitar papel de vendedor (rejeicao)",
        method: "POST",
        path: "/v1/seller-applications",
        auth: "rejected",
        description: "Autenticado. Cria a solicitacao que sera rejeitada.",
        body: {
          storeName: "Loja Rejeitada {{runId}}",
          description: "Solicitacao automatizada via Newman",
        },
        postmanTests: scripts.createRejectedApplicationTests,
        insomniaAfterResponse: insomniaScripts.createRejectedApplicationAfter,
      },
      {
        name: "Listar solicitacoes (ADMIN)",
        method: "GET",
        path: "/v1/admin/seller-applications",
        auth: "admin",
        description: "Requer ADMIN. Lista solicitacoes com filtro, paginacao e ordem.",
        query: [
          { key: "status", value: "PENDING", description: "PENDING/APPROVED/REJECTED" },
          ...pageQuery,
        ],
        postmanTests: scripts.applicationsListTests,
      },
      {
        name: "Aprovar solicitacao (ADMIN)",
        method: "PATCH",
        path: "/v1/admin/seller-applications/{{applicationId}}/approve",
        auth: "admin",
        description: "Requer ADMIN. Concede papel SELLER ao solicitante.",
        postmanTests: scripts.approveTests,
      },
      {
        name: "Login novo vendedor",
        method: "POST",
        path: "/v1/auth/login",
        auth: "none",
        description: "Publico. Confirma que a aprovacao concedeu o papel SELLER.",
        body: { email: "{{applicantEmail}}", password: "{{applicantPassword}}" },
        postmanTests: scripts.loginNewSellerTests,
      },
      {
        name: "Minha solicitacao aprovada",
        method: "GET",
        path: "/v1/seller-applications/me",
        auth: "newSeller",
        description: "Autenticado. Confirma status APPROVED pelo proprio solicitante.",
        postmanTests: scripts.myApprovedApplicationTests,
      },
      {
        name: "Rejeitar solicitacao (ADMIN)",
        method: "PATCH",
        path: "/v1/admin/seller-applications/{{rejectedApplicationId}}/reject",
        auth: "admin",
        description: "Requer ADMIN. Rejeita com motivo e salva o estado REJECTED.",
        body: { reason: "Documentacao incompleta" },
        postmanTests: scripts.rejectTests,
      },
      {
        name: "Listar categorias",
        method: "GET",
        path: "/v1/categories",
        auth: "none",
        description: "Publico. Lista as categorias seedadas.",
        postmanTests: scripts.categoriesTests,
      },
      {
        name: "Criar categoria (ADMIN)",
        method: "POST",
        path: "/v1/admin/categories",
        auth: "admin",
        description: "Requer ADMIN. Cria categoria unica por execucao.",
        body: {
          name: "{{categoryName}}",
          description: "Categoria criada pela automacao",
        },
        postmanTests: scripts.createCategoryTests,
        insomniaAfterResponse: insomniaScripts.createCategoryAfter,
      },
    ],
  },
  {
    name: "02 - Usuarios",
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
    ],
  },
  {
    name: "03 - Produtos",
    description: "Catalogo publico e gestao de produtos pelo vendedor autenticado.",
    requests: [
      {
        name: "Listar/buscar produtos",
        method: "GET",
        path: "/v1/products",
        auth: "none",
        description: "Publico. Lista produtos ativos com filtros JSON:API e resposta JSON:API.",
        query: [
          { key: "filter[name]", value: "", description: "Busca textual" },
          { key: "filter[sellerId]", value: "{{sellerId}}", description: "Filtro por vendedor" },
          { key: "page[number]", value: "1", description: "Pagina (base 1)" },
          { key: "page[size]", value: "20", description: "Tamanho da pagina (1 a 100)" },
          { key: "sort", value: "-createdAt", description: "Ordenacao; - indica descendente" },
        ],
        postmanTests: scripts.productsListTests,
        insomniaAfterResponse: insomniaScripts.productsListAfter,
      },
      {
        name: "Detalhar produto",
        method: "GET",
        path: "/v1/products/{{productId}}",
        auth: "none",
        description: "Publico. Detalha o produto e valida ratingAverage/ratingCount.",
        postmanTests: scripts.productDetailTests,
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
        name: "Enviar imagem do produto",
        method: "POST",
        path: "/v1/products/{{productId}}/images",
        auth: "seller",
        description: "Requer SELLER. Envia o fixture PNG como campo files e salva imageUrl.",
        formData: [
          {
            key: "files",
            type: "file",
            src: "{{imagePath}}",
            description: "PNG de teste",
          },
        ],
        postmanTests: scripts.uploadImagesTests,
        insomniaAfterResponse: insomniaScripts.uploadImagesAfter,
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
    name: "04 - Favoritos",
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
    name: "05 - Carrinho",
    description: "Carrinho do comprador autenticado. O DELETE fica na pasta 09 - Cleanup.",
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
    name: "06 - Pedidos",
    description: "Checkout simulado e consulta de pedidos do comprador e do vendedor.",
    requests: [
      {
        name: "Checkout",
        method: "POST",
        path: "/v1/orders/checkout",
        auth: "buyer",
        description: "Autenticado. Exige itens no carrinho. Salva orderId. Retorna 201.",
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
      {
        name: "Detalhar pedido do vendedor",
        method: "GET",
        path: "/v1/orders/seller/{{orderId}}",
        auth: "seller",
        description: "Requer SELLER. Detalha apenas os itens pertinentes ao vendedor.",
        postmanTests: scripts.sellerOrderDetailTests,
      },
    ],
  },
  {
    name: "07 - Avaliacoes",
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
        name: "Listar produtos por nota minima",
        method: "GET",
        path: "/v1/products",
        auth: "none",
        description: "Publico. Valida o filtro JSON:API filter[minRating] apos a avaliacao.",
        query: [
          { key: "filter[minRating]", value: "1", description: "Nota minima (1 a 5)" },
          { key: "page[number]", value: "1", description: "Pagina (base 1)" },
          { key: "page[size]", value: "20", description: "Tamanho da pagina (1 a 100)" },
        ],
        postmanTests: [status(200), jsonApiPagination].join("\n"),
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
    name: "08 - Cenarios negativos",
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
        name: "Consumer em rota ADMIN",
        method: "GET",
        path: "/v1/admin/seller-applications",
        auth: "buyer",
        description: "Espera 403 ADMIN_ROLE_REQUIRED com token de CONSUMER.",
        postmanTests: scripts.forbiddenAdminTests,
      },
      {
        name: "Produto inexistente",
        method: "GET",
        path: "/v1/products/produto-inexistente",
        auth: "none",
        description: "Espera 404 com corpo de erro padronizado.",
        postmanTests: scripts.notFoundTests,
      },
      {
        name: "Parametro invalido na listagem",
        method: "GET",
        path: "/v1/products",
        auth: "none",
        description: "Espera 400 JSON:API para parametro desconhecido.",
        query: [{ key: "search", value: "invalido", description: "Parametro nao suportado" }],
        postmanTests: scripts.jsonApiInvalidQueryTests,
      },
      {
        name: "E-mail duplicado",
        method: "POST",
        path: "/v1/users",
        auth: "none",
        description: "Espera 409 usando o e-mail cadastrado em 00 - Preparacao e Auth.",
        body: { name: "Duplicado", email: "{{buyerEmail}}", password: "{{buyerPassword}}" },
        postmanTests: scripts.conflictTests,
      },
      {
        name: "Solicitacao ja revisada",
        method: "PATCH",
        path: "/v1/admin/seller-applications/{{applicationId}}/reject",
        auth: "admin",
        description: "Espera 409 ao rejeitar solicitacao ja aprovada.",
        body: { reason: "Dupla revisao" },
        postmanTests: scripts.alreadyReviewedTests,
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
    name: "09 - Cleanup",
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
        name: "Remover imagem do produto",
        method: "DELETE",
        path: "/v1/products/{{productId}}/images",
        auth: "seller",
        description: "Requer SELLER. Remove a imagem enviada pela query url.",
        query: [{ key: "url", value: "{{imageUrl}}", description: "URL exata da imagem" }],
        postmanTests: status(200),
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
  sellerEmail: "seller@marketplace.dev",
  sellerPassword: "Senha@123",
  adminName: "Administrador",
  adminEmail: "admin@marketplace.dev",
  adminPassword: "Senha@123",
  applicantName: "Solicitante Teste",
  applicantEmail: "applicant@example.com",
  applicantPassword: "Senha@123",
  rejectedEmail: "rejected@example.com",
  rejectedPassword: "Senha@123",
  buyerToken: "",
  sellerToken: "",
  adminToken: "",
  applicantToken: "",
  rejectedToken: "",
  newSellerToken: "",
  buyerId: "",
  sellerId: "",
  applicantId: "",
  rejectedUserId: "",
  applicationId: "",
  rejectedApplicationId: "",
  productId: "",
  reviewId: "",
  orderId: "",
  imageUrl: "",
  imagePath: "docs/api/fixtures/product.png",
  runId: "",
  productName: "Produto Teste",
  categoryName: "Categoria Teste",
  page: "0",
  size: "20",
  paymentMethod: "CREDIT_CARD_MOCK",
  invalidToken: "token-invalido",
};

const toInsomniaTemplate = (value) =>
  String(value).replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, name) => `{{ _.${name} }}`);

const postmanUrl = (request) => {
  const queryString = (request.query || [])
    .map((query) => `${encodeURIComponent(query.key)}=${query.value}`)
    .join("&");
  const raw = `{{baseUrl}}${request.path}${queryString ? `?${queryString}` : ""}`;
  const url = {
    raw,
    host: ["{{baseUrl}}"],
    path: request.path.split("/").filter(Boolean),
  };

  if (request.query && request.query.length > 0) {
    url.query = request.query.map((query) => ({
      key: encodeURIComponent(query.key),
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

const bearerTokens = {
  buyer: "{{buyerToken}}",
  seller: "{{sellerToken}}",
  admin: "{{adminToken}}",
  applicant: "{{applicantToken}}",
  rejected: "{{rejectedToken}}",
  newSeller: "{{newSellerToken}}",
  invalid: "{{invalidToken}}",
};

const insomniaBearerTokens = {
  buyer: "{{ _.buyerToken }}",
  seller: "{{ _.sellerToken }}",
  admin: "{{ _.adminToken }}",
  applicant: "{{ _.applicantToken }}",
  rejected: "{{ _.rejectedToken }}",
  newSeller: "{{ _.newSellerToken }}",
  invalid: "{{ _.invalidToken }}",
};

const postmanRequest = (request) => {
  const item = {
    name: request.name,
    request: {
      method: request.method,
      header: request.body ? [{ key: "Content-Type", value: "application/json" }] : [],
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

  if (request.formData) {
    item.request.body = {
      mode: "formdata",
      formdata: request.formData.map((field) => ({
        key: field.key,
        type: field.type || "text",
        value: field.value === undefined ? undefined : String(field.value),
        src: field.src,
        description: field.description || "",
      })),
    };
  }

  if (request.auth === "none") {
    item.request.auth = { type: "noauth" };
  } else if (bearerTokens[request.auth]) {
    item.request.auth = {
      type: "bearer",
      bearer: [{ key: "token", value: bearerTokens[request.auth], type: "string" }],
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
    name: "NordeShopping API",
    description:
      "Colecao completa dos endpoints do NordeShopping, incluindo admin, solicitacoes de vendedor, imagens, avaliacoes e cenarios negativos. Fonte canonica: docs/api/scripts/generate-collections.mjs. Executavel com Newman; consulte docs/api/README.md.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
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
  values: Object.entries({ ...collectionVariables, ...overrides }).map(([key, value]) => ({
    key,
    value: String(value),
    type: "default",
    enabled: true,
  })),
  _postman_variable_scope: "environment",
  _postman_exported_at: now(),
  _postman_exported_using: "NordeShopping collection generator",
});

const workspace = {
  _id: "wrk_nordeshopping",
  parentId: null,
  modified: Date.now(),
  created: Date.now(),
  name: "NordeShopping API",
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
          token: insomniaBearerTokens[request.auth] || "{{ _.buyerToken }}",
          prefix: "",
        };

  const body = request.formData
    ? {
        mimeType: "multipart/form-data",
        params: request.formData.map((field) => ({
          name: field.key,
          value: field.src || field.value || "",
          type: field.type || "text",
        })),
      }
    : request.body
      ? {
          mimeType: "application/json",
          text: toInsomniaTemplate(JSON.stringify(request.body, null, 2)),
        }
      : {};

  return {
    _id: `req_${String(index).padStart(3, "0")}`,
    parentId: folderId,
    modified: Date.now(),
    created: Date.now(),
    url: toInsomniaTemplate(`{{baseUrl}}${request.path}`),
    name: request.name,
    description: request.description || "",
    method: request.method,
    body,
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
  _id: "env_nordeshopping_local",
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
    insomniaResources.push(insomniaRequest(request, group._id, globalIndex));
  });
});

const insomniaExport = {
  _type: "export",
  __export_format: 4,
  __export_date: now(),
  __export_source: "insomnia.desktop.app:nordeshopping-generator",
  resources: insomniaResources,
};

await writeJson(resolve(postmanDir, "NordeShopping.postman_collection.json"), postmanCollection);
await writeJson(
  resolve(postmanDir, "NordeShopping-Local.postman_environment.json"),
  postmanEnvironment("NordeShopping - Local", "a1b2c3d4-0000-4000-8000-000000000001"),
);
await writeJson(
  resolve(postmanDir, "NordeShopping-CI.postman_environment.json"),
  postmanEnvironment("NordeShopping - CI", "a1b2c3d4-0000-4000-8000-000000000002", {
    buyerEmail: "buyer-ci@example.com",
    sellerEmail: "seller@marketplace.dev",
    adminEmail: "admin@marketplace.dev",
    imagePath: "docs/api/fixtures/product.png",
  }),
);
await writeJson(resolve(insomniaDir, "NordeShopping.insomnia.json"), insomniaExport);

console.log("Colecoes geradas em docs/api/postman e docs/api/insomnia.");
