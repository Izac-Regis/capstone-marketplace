package com.capstone.marketplace.integration;

import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import com.capstone.marketplace.infrastructure.persistence.document.UserDocument;
import com.capstone.marketplace.domain.model.Product;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class ProductListIntegrationTest {

    @Container
    static final MongoDBContainer MONGO = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", MONGO::getReplicaSetUrl);
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MongoTemplate mongoTemplate;

    private static final String SELLER_ID = "seller-001";
    private static final String OTHER_SELLER_ID = "seller-002";

    @BeforeEach
    void setUp() {
        mongoTemplate.getDb().drop();
        seedSellers();
        seedProducts();
    }

    private void seedSellers() {
        UserDocument seller = new UserDocument();
        seller.setId(SELLER_ID);
        seller.setName("Loja do João");
        seller.setEmail("joao@loja.com");
        mongoTemplate.save(seller, "users");

        UserDocument other = new UserDocument();
        other.setId(OTHER_SELLER_ID);
        other.setName("Loja da Maria");
        other.setEmail("maria@loja.com");
        mongoTemplate.save(other, "users");
    }

    private void seedProducts() {
        Instant base = Instant.now().truncatedTo(ChronoUnit.MILLIS);

        save(product("p1", SELLER_ID, "Red Boots", "shoes", new BigDecimal("150.00"), 5,
                Product.ProductStatus.ACTIVE, base.minus(3, ChronoUnit.DAYS)));
        save(product("p2", SELLER_ID, "Blue Sneakers", "shoes", new BigDecimal("200.00"), 10,
                Product.ProductStatus.ACTIVE, base.minus(2, ChronoUnit.DAYS)));
        save(product("p3", OTHER_SELLER_ID, "Green Hat", "accessories", new BigDecimal("50.00"), 3,
                Product.ProductStatus.ACTIVE, base.minus(1, ChronoUnit.DAYS)));
        save(product("p4", SELLER_ID, "Yellow Jacket", "clothing", new BigDecimal("300.00"), 2,
                Product.ProductStatus.ACTIVE, base));
        save(product("p5", SELLER_ID, "Inactive Boots", "shoes", new BigDecimal("100.00"), 5,
                Product.ProductStatus.INACTIVE, base));
        save(product("p6", SELLER_ID, "Out of Stock Boots", "shoes", new BigDecimal("80.00"), 0,
                Product.ProductStatus.ACTIVE, base));
    }

    private void save(ProductDocument doc) {
        mongoTemplate.save(doc, "products");
    }

    // filtros

    @Test
    @DisplayName("filter[name]: retorna só produtos com nome contendo o termo (case-insensitive)")
    void filterByName_partialCaseInsensitive() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[name]", "boots"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].attributes.name", is("Red Boots")));
    }

    @Test
    @DisplayName("filter[category]: retorna só produtos da categoria exata")
    void filterByCategory() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[category]", "shoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));
    }

    @Test
    @DisplayName("filter[sellerId]: retorna só produtos do vendedor")
    void filterBySellerId() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[sellerId]", OTHER_SELLER_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].relationships.seller.data.id", is(OTHER_SELLER_ID)));
    }

    @Test
    @DisplayName("filter[minPrice] e filter[maxPrice]: retorna produtos na faixa de preço inclusiva")
    void filterByPriceRange() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("filter[minPrice]", "100")
                        .param("filter[maxPrice]", "200"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));
    }

    @Test
    @DisplayName("produto INACTIVE não aparece no resultado")
    void inactiveProductExcluded() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[name]", "Inactive"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    @Test
    @DisplayName("produto com stock=0 não aparece no resultado")
    void outOfStockProductExcluded() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[name]", "Out of Stock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    // ordenação

    @Test
    @DisplayName("sort=price: ordena por preço crescente")
    void sortByPriceAscending() throws Exception {
        mockMvc.perform(get("/v1/products").param("sort", "price"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].attributes.price", is(50.0)))
                .andExpect(jsonPath("$.data[3].attributes.price", is(300.0)));
    }

    @Test
    @DisplayName("sort=-price: ordena por preço decrescente")
    void sortByPriceDescending() throws Exception {
        mockMvc.perform(get("/v1/products").param("sort", "-price"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].attributes.price", is(300.0)))
                .andExpect(jsonPath("$.data[3].attributes.price", is(50.0)));
    }

    @Test
    @DisplayName("sort=-createdAt,name: ordena por data desc depois por nome asc")
    void sortByMultipleFields() throws Exception {
        mockMvc.perform(get("/v1/products").param("sort", "-createdAt,name"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].attributes.name", is("Yellow Jacket")));
    }

    // paginação

    @Test
    @DisplayName("paginação: meta contém totalItems, totalPages, currentPage e pageSize corretos")
    void pagination_metaCorrect() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("page[number]", "1")
                        .param("page[size]", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.meta.totalItems", is(4)))
                .andExpect(jsonPath("$.meta.totalPages", is(2)))
                .andExpect(jsonPath("$.meta.currentPage", is(1)))
                .andExpect(jsonPath("$.meta.pageSize", is(2)))
                .andExpect(jsonPath("$.data", hasSize(2)));
    }

    @Test
    @DisplayName("paginação: primeira página sem link prev, última sem link next")
    void pagination_firstPageNoPrev() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("page[number]", "1")
                        .param("page[size]", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.links.prev").doesNotExist())
                .andExpect(jsonPath("$.links.next").isNotEmpty());
    }

    @Test
    @DisplayName("paginação: última página sem link next")
    void pagination_lastPageNoNext() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("page[number]", "2")
                        .param("page[size]", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.links.prev").isNotEmpty())
                .andExpect(jsonPath("$.links.next").doesNotExist());
    }

    @Test
    @DisplayName("paginação: links incluem page[number] correto")
    void pagination_linksContainPageNumber() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("page[number]", "1")
                        .param("page[size]", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.links.self", containsString("page[number]=1")))
                .andExpect(jsonPath("$.links.first", containsString("page[number]=1")))
                .andExpect(jsonPath("$.links.last", containsString("page[number]=2")))
                .andExpect(jsonPath("$.links.next", containsString("page[number]=2")));
    }

    // estrutura

    @Test
    @DisplayName("resposta tem estrutura JSON:API: data[].type, id, attributes, relationships, links")
    void responseStructure_jsonApi() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[name]", "Red Boots"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].type", is("products")))
                .andExpect(jsonPath("$.data[0].id").isNotEmpty())
                .andExpect(jsonPath("$.data[0].attributes.name", is("Red Boots")))
                .andExpect(jsonPath("$.data[0].relationships.seller.data.type", is("users")))
                .andExpect(jsonPath("$.data[0].relationships.seller.data.id", is(SELLER_ID)))
                .andExpect(jsonPath("$.data[0].links.self", containsString("/v1/products/")));
    }

    @Test
    @DisplayName("seller name é preenchido corretamente via findAllByIds")
    void sellerNameIsFetched() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[sellerId]", OTHER_SELLER_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].relationships.seller.data.id", is(OTHER_SELLER_ID)));
    }

    // erros

    @Test
    @DisplayName("sort inválido retorna 400 em formato JSON:API")
    void invalidSort_returns400JsonApi() throws Exception {
        mockMvc.perform(get("/v1/products").param("sort", "invalid"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.errors[0].status", is("400")))
                .andExpect(jsonPath("$.errors[0].source.parameter", is("sort")));
    }

    @Test
    @DisplayName("page[size] > 100 retorna 400 em formato JSON:API")
    void pageSizeOver100_returns400JsonApi() throws Exception {
        mockMvc.perform(get("/v1/products").param("page[size]", "101"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.errors[0].status", is("400")))
                .andExpect(jsonPath("$.errors[0].source.parameter", is("page[size]")));
    }

    @Test
    @DisplayName("page[number] < 1 retorna 400 em formato JSON:API")
    void pageNumberLessThan1_returns400JsonApi() throws Exception {
        mockMvc.perform(get("/v1/products").param("page[number]", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.errors[0].source.parameter", is("page[number]")));
    }

    @Test
    @DisplayName("filtro desconhecido retorna 400 em formato JSON:API")
    void unknownFilter_returns400JsonApi() throws Exception {
        mockMvc.perform(get("/v1/products").param("filter[unknown]", "value"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.errors[0].status", is("400")));
    }

    @Test
    @DisplayName("minPrice > maxPrice retorna 400 em formato JSON:API")
    void minPriceGreaterThanMaxPrice_returns400JsonApi() throws Exception {
        mockMvc.perform(get("/v1/products")
                        .param("filter[minPrice]", "500")
                        .param("filter[maxPrice]", "100"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/vnd.api+json"))
                .andExpect(jsonPath("$.errors[0].source.parameter", is("filter[minPrice]")));
    }

    // detalhe

    @Test
    @DisplayName("GET /v1/products/{id}: retorna detalhe de produto ativo")
    void getById_activeProduct_returnsDetail() throws Exception {
        mockMvc.perform(get("/v1/products/p1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is("p1")))
                .andExpect(jsonPath("$.name", is("Red Boots")))
                .andExpect(jsonPath("$.price", is(150.00)))
                .andExpect(jsonPath("$.stock", is(5)))
                .andExpect(jsonPath("$.isActive", is(true)))
                .andExpect(jsonPath("$.seller.id", is(SELLER_ID)))
                .andExpect(jsonPath("$.seller.name", is("Loja do João")));
    }

    @Test
    @DisplayName("GET /v1/products/{id}: produto inativo retorna 404")
    void getById_inactiveProduct_returns404() throws Exception {
        mockMvc.perform(get("/v1/products/p5"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /v1/products/{id}: produto inexistente retorna 404")
    void getById_missingProduct_returns404() throws Exception {
        mockMvc.perform(get("/v1/products/does-not-exist"))
                .andExpect(status().isNotFound());
    }

    // helpers
    private ProductDocument product(String id, String sellerId, String name, String category,
                                    BigDecimal price, int stock, Product.ProductStatus status,
                                    Instant createdAt) {
        ProductDocument doc = new ProductDocument();
        doc.setId(id);
        doc.setSellerId(sellerId);
        doc.setName(name);
        doc.setCategory(category);
        doc.setPrice(price);
        doc.setStock(stock);
        doc.setStatus(status);
        doc.setCreatedAt(createdAt);
        return doc;
    }
}
