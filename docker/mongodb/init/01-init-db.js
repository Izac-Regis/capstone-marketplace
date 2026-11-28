// ═══════════════════════════════════════════════════════════════════════
// Capstone Marketplace – MongoDB Initialization Script
// ═══════════════════════════════════════════════════════════════════════
// Executado automaticamente pelo Docker Entrypoint na primeira
// inicialização do container (via /docker-entrypoint-initdb.d/).
//
// Cria: usuário da aplicação, coleções com validação JSON Schema,
// índices únicos/compostos e dados iniciais de seed (dev).
// ═══════════════════════════════════════════════════════════════════════

const DB_NAME = "capstone_marketplace";
const APP_USER = process.env.MONGO_APP_USER || "capstone_app";
const APP_PASSWORD = process.env.MONGO_APP_PASSWORD || "capstone_secret";

// Conectar ao banco da aplicação
const db = db.getSiblingDB(DB_NAME);

// ─── 1. Criar Usuário da Aplicação ──────────────────────────────────
print(">>> Criando usuário da aplicação...");
db.createUser({
  user: APP_USER,
  pwd: APP_PASSWORD,
  roles: [
    { role: "readWrite", db: DB_NAME },
    { role: "dbAdmin", db: DB_NAME },
  ],
});
print(">>> Usuário criado com sucesso: " + APP_USER);

// ─── 2. Coleção: users ─────────────────────────────────────────────
print(">>> Criando coleção 'users'...");
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "passwordHash", "roles", "status", "createdAt", "updatedAt"],
      properties: {
        _id: { bsonType: "objectId" },
        name: {
          bsonType: "string",
          minLength: 2,
          maxLength: 120,
          description: "Nome completo do usuário",
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "E-mail único do usuário",
        },
        passwordHash: {
          bsonType: "string",
          description: "Hash bcrypt da senha",
        },
        roles: {
          bsonType: "array",
          items: {
            bsonType: "string",
            enum: ["CONSUMER", "SELLER", "ADMIN"],
          },
          minItems: 1,
          uniqueItems: true,
          description: "Papéis do usuário: CONSUMER, SELLER e/ou ADMIN",
        },
        profile: {
          bsonType: "object",
          properties: {
            phone: { bsonType: "string" },
            avatarUrl: { bsonType: "string" },
            bio: { bsonType: "string", maxLength: 500 },
            address: {
              bsonType: "object",
              properties: {
                street: { bsonType: "string" },
                city: { bsonType: "string" },
                state: { bsonType: "string" },
                zipCode: { bsonType: "string" },
                country: { bsonType: "string" },
              },
            },
          },
        },
        status: {
          bsonType: "string",
          enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
          description: "Status da conta",
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.users.createIndex({ email: 1 }, { unique: true, name: "idx_users_email_unique" });
db.users.createIndex({ roles: 1 }, { name: "idx_users_roles" });
db.users.createIndex({ status: 1 }, { name: "idx_users_status" });
print(">>> Coleção 'users' criada com índices.");

// ─── 2.1. Coleção: seller_applications ──────────────────────────────
print(">>> Criando coleção 'seller_applications'...");
db.createCollection("seller_applications", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "storeName", "status", "createdAt", "updatedAt"],
      properties: {
        userId: {
          bsonType: "string",
          description: "ID do usuário solicitante",
        },
        storeName: {
          bsonType: "string",
          minLength: 2,
          maxLength: 120,
          description: "Nome da loja",
        },
        description: {
          bsonType: ["string", "null"],
          maxLength: 1000,
          description: "Descrição da loja",
        },
        status: {
          bsonType: "string",
          enum: ["PENDING", "APPROVED", "REJECTED"],
          description: "Situação da solicitação",
        },
        reviewedBy: {
          bsonType: ["string", "null"],
          description: "ID do administrador que revisou",
        },
        rejectionReason: {
          bsonType: ["string", "null"],
          maxLength: 500,
          description: "Motivo da rejeição",
        },
        reviewedAt: {
          bsonType: ["date", "null"],
          description: "Data da revisão",
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});
db.seller_applications.createIndex({ userId: 1 }, { name: "idx_seller_applications_user" });
db.seller_applications.createIndex(
  { userId: 1, createdAt: -1 },
  { name: "idx_seller_applications_user_date" }
);
db.seller_applications.createIndex({ status: 1 }, { name: "idx_seller_applications_status" });
print(">>> Coleção 'seller_applications' criada com índices.");

// ─── 3. Coleção: products ──────────────────────────────────────────
print(">>> Criando coleção 'products'...");
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["sellerId", "name", "price", "stock", "status", "createdAt", "updatedAt"],
      properties: {
        _id: { bsonType: "objectId" },
        sellerId: {
          bsonType: ["objectId", "string"],
          description: "Referência ao vendedor (users._id)",
        },
        name: {
          bsonType: "string",
          minLength: 3,
          maxLength: 200,
          description: "Nome do produto",
        },
        description: {
          bsonType: "string",
          maxLength: 2000,
          description: "Descrição detalhada",
        },
        price: {
          bsonType: "decimal",
          description: "Preço unitário (Decimal128, > 0)",
        },
        stock: {
          bsonType: "int",
          minimum: 0,
          description: "Quantidade em estoque (inteiro >= 0)",
        },
        images: {
          bsonType: "array",
          items: { bsonType: "string" },
          maxItems: 10,
          description: "URLs das imagens do produto (max 10)",
        },
        category: {
          bsonType: "string",
          maxLength: 100,
          description: "Categoria do produto",
        },
        status: {
          bsonType: "string",
          enum: ["ACTIVE", "INACTIVE"],
          description: "ACTIVE = visível; INACTIVE = soft-deleted",
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.products.createIndex({ sellerId: 1 }, { name: "idx_products_seller" });
db.products.createIndex({ status: 1, name: 1 }, { name: "idx_products_status_name" });
db.products.createIndex({ category: 1 }, { name: "idx_products_category" });
db.products.createIndex(
  { name: "text", description: "text" },
  { name: "idx_products_text_search", weights: { name: 10, description: 5 } }
);
db.products.createIndex({ price: 1 }, { name: "idx_products_price" });
db.products.createIndex({ createdAt: -1 }, { name: "idx_products_created_desc" });
print(">>> Coleção 'products' criada com índices.");

// ─── 4. Coleção: favorites ──────────────────────────────────────────
print(">>> Criando coleção 'favorites'...");
db.createCollection("favorites", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "productId", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        userId: { bsonType: ["objectId", "string"] },
        productId: { bsonType: ["objectId", "string"] },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.favorites.createIndex(
  { userId: 1, productId: 1 },
  { unique: true, name: "idx_favorites_user_product_unique" }
);
db.favorites.createIndex({ userId: 1 }, { name: "idx_favorites_user" });
print(">>> Coleção 'favorites' criada com índices.");

// ─── 5. Coleção: carts ─────────────────────────────────────────────
print(">>> Criando coleção 'carts'...");
db.createCollection("carts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "status", "createdAt", "updatedAt"],
      properties: {
        _id: { bsonType: "objectId" },
        userId: {
          bsonType: ["objectId", "string"],
          description: "Dono do carrinho",
        },
        status: {
          bsonType: "string",
          enum: ["ACTIVE", "CHECKED_OUT", "ABANDONED"],
          description: "Apenas 1 carrinho ACTIVE por usuário",
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.carts.createIndex(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "ACTIVE" },
    name: "idx_carts_user_active_unique",
  }
);
print(">>> Coleção 'carts' criada com índices.");

// ─── 6. Coleção: cart_items ─────────────────────────────────────────
print(">>> Criando coleção 'cart_items'...");
db.createCollection("cart_items", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["cartId", "productId", "quantity"],
      properties: {
        _id: { bsonType: "objectId" },
        cartId: { bsonType: ["objectId", "string"] },
        productId: { bsonType: ["objectId", "string"] },
        quantity: {
          bsonType: "int",
          minimum: 1,
          description: "Quantidade (>= 1)",
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.cart_items.createIndex(
  { cartId: 1, productId: 1 },
  { unique: true, name: "idx_cart_items_cart_product_unique" }
);
db.cart_items.createIndex({ cartId: 1 }, { name: "idx_cart_items_cart" });
print(">>> Coleção 'cart_items' criada com índices.");

// ─── 7. Coleção: orders ────────────────────────────────────────────
print(">>> Criando coleção 'orders'...");
db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["buyerId", "total", "status", "paymentStatus", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        buyerId: {
          bsonType: ["objectId", "string"],
          description: "Comprador",
        },
        total: {
          bsonType: "decimal",
          description: "Total do pedido (Decimal128)",
        },
        status: {
          bsonType: "string",
          enum: ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"],
          description: "Status do pedido",
        },
        paymentStatus: {
          bsonType: "string",
          enum: ["PENDING", "APPROVED", "REJECTED"],
          description: "Status do pagamento",
        },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.orders.createIndex({ buyerId: 1, createdAt: -1 }, { name: "idx_orders_buyer_date" });
db.orders.createIndex({ status: 1 }, { name: "idx_orders_status" });
db.orders.createIndex({ createdAt: -1 }, { name: "idx_orders_created_desc" });
print(">>> Coleção 'orders' criada com índices.");

// ─── 8. Coleção: order_items ────────────────────────────────────────
print(">>> Criando coleção 'order_items'...");
db.createCollection("order_items", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "orderId",
        "productId",
        "sellerId",
        "productName",
        "unitPrice",
        "quantity",
        "subtotal",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        orderId: { bsonType: ["objectId", "string"] },
        productId: {
          bsonType: ["objectId", "string"],
          description: "Referência ao produto (snapshot)",
        },
        sellerId: {
          bsonType: ["objectId", "string"],
          description: "Vendedor no momento da compra",
        },
        productName: {
          bsonType: "string",
          description: "Nome do produto (snapshot imutável)",
        },
        productDescription: {
          bsonType: ["string", "null"],
          description: "Descrição do produto (snapshot imutável)",
        },
        productImageUrl: {
          bsonType: ["string", "null"],
          description: "Primeira imagem do produto (snapshot imutável)",
        },
        productCategory: {
          bsonType: ["string", "null"],
          description: "Categoria do produto (snapshot imutável)",
        },
        snapshottedAt: {
          bsonType: ["date", "null"],
          description: "Instante em que o snapshot foi registrado",
        },
        unitPrice: {
          bsonType: "decimal",
          description: "Preço unitário (snapshot imutável)",
        },
        quantity: {
          bsonType: "int",
          minimum: 1,
        },
        subtotal: {
          bsonType: "decimal",
          description: "unitPrice × quantity",
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.order_items.createIndex({ orderId: 1 }, { name: "idx_order_items_order" });
db.order_items.createIndex({ sellerId: 1, orderId: 1 }, { name: "idx_order_items_seller_order" });
db.order_items.createIndex({ productId: 1 }, { name: "idx_order_items_product" });
print(">>> Coleção 'order_items' criada com índices.");

// ─── 9. Coleção: payments ───────────────────────────────────────────
print(">>> Criando coleção 'payments'...");
db.createCollection("payments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["orderId", "buyerId", "amount", "method", "status", "simulated", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        orderId: { bsonType: ["objectId", "string"] },
        buyerId: { bsonType: ["objectId", "string"] },
        amount: {
          bsonType: "decimal",
          description: "Valor pago (Decimal128)",
        },
        method: {
          bsonType: "string",
          enum: ["CREDIT_CARD_MOCK", "CREDIT_CARD", "DEBIT_CARD", "PIX", "BOLETO"],
          description: "Método de pagamento",
        },
        status: {
          bsonType: "string",
          enum: ["PENDING", "APPROVED", "REJECTED"],
        },
        simulated: {
          bsonType: "bool",
          description: "Flag obrigatória: true = pagamento simulado",
        },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.payments.createIndex({ orderId: 1 }, { unique: true, name: "idx_payments_order_unique" });
db.payments.createIndex({ buyerId: 1 }, { name: "idx_payments_buyer" });
print(">>> Coleção 'payments' criada com índices.");

// ─── 10. Coleção: reviews ───────────────────────────────────────────
print(">>> Criando coleção 'reviews'...");
db.createCollection("reviews", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["productId", "orderId", "userId", "rating", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        productId: { bsonType: ["objectId", "string"] },
        orderId: {
          bsonType: ["objectId", "string"],
          description: "Pedido que comprova a compra",
        },
        userId: {
          bsonType: ["objectId", "string"],
          description: "Comprador verificado",
        },
        rating: {
          bsonType: "int",
          minimum: 1,
          maximum: 5,
          description: "Nota de 1 a 5",
        },
        comment: {
          bsonType: "string",
          maxLength: 1000,
        },
        relevanceCount: {
          bsonType: "int",
          minimum: 0,
          description: "Contador de votos de relevância",
        },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.reviews.createIndex(
  { productId: 1, userId: 1, orderId: 1 },
  { unique: true, name: "idx_reviews_product_user_order_unique" }
);
db.reviews.createIndex({ productId: 1, createdAt: -1 }, { name: "idx_reviews_product_date" });
db.reviews.createIndex({ userId: 1 }, { name: "idx_reviews_user" });
print(">>> Coleção 'reviews' criada com índices.");

// ─── 11. Coleção: review_votes ──────────────────────────────────────
print(">>> Criando coleção 'review_votes'...");
db.createCollection("review_votes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["reviewId", "userId", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        reviewId: { bsonType: ["objectId", "string"] },
        userId: { bsonType: ["objectId", "string"] },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.review_votes.createIndex(
  { reviewId: 1, userId: 1 },
  { unique: true, name: "idx_review_votes_review_user_unique" }
);
db.review_votes.createIndex({ reviewId: 1 }, { name: "idx_review_votes_review" });
print(">>> Coleção 'review_votes' criada com índices.");

// ═══════════════════════════════════════════════════════════════════════
print("═══════════════════════════════════════════════════");
print(">>> Inicialização do MongoDB concluída com sucesso!");
print(">>> Banco: " + DB_NAME);
print(">>> Coleções: users, seller_applications, products, favorites, carts,");
print(">>>           cart_items, orders, order_items, payments, reviews, review_votes");
print("═══════════════════════════════════════════════════");
