package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.cart.CartItemResult;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderItemResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutItemResult;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderItemResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.product.SortField;
import com.capstone.marketplace.application.dto.review.ReviewAuthor;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.presentation.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.presentation.dto.cart.CartItemRequest;
import com.capstone.marketplace.presentation.dto.category.CategoryCreateRequest;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.order.CheckoutRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductListResponse;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRequest;
import com.capstone.marketplace.presentation.dto.user.LoginRequest;
import com.capstone.marketplace.presentation.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.presentation.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.presentation.dto.user.UserRegisterRequest;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WebMappersTest {

    @Test
    void pageResponseOf_mapsBothVariants() {
        Page<String> page = new PageImpl<>(List.of("a", "b"), PageRequest.of(0, 2), 2);
        PageResponse<String> direct = PageResponse.of(page);
        assertEquals(List.of("a", "b"), direct.content());
        assertEquals(0, direct.currentPage());

        PageResponse<Integer> mapped = PageResponse.of(page, String::length);
        assertEquals(List.of(1, 1), mapped.content());
    }

    @Test
    void cartWebMapper_mapsAllAndNulls() {
        CartWebMapper mapper = new CartWebMapperImpl();
        assertNull(mapper.toCommand((CartItemRequest) null));
        assertNull(mapper.toCommand((CartItemQuantityRequest) null));
        assertNull(mapper.toResponse((CartResult) null));
        assertNull(mapper.toResponse((CartItemResult) null));

        assertNotNull(mapper.toCommand(new CartItemRequest("p1", 2)));
        assertNotNull(mapper.toCommand(new CartItemQuantityRequest(3)));

        CartItemResult item = new CartItemResult("p1", "Prod", "s1", BigDecimal.TEN, 2, new BigDecimal("20"));
        assertNotNull(mapper.toResponse(item));

        CartResult cart = new CartResult("c1", "u1", List.of(item), new BigDecimal("20"));
        assertEquals(1, mapper.toResponse(cart).items().size());

        CartResult cartNullItems = new CartResult("c1", "u1", null, BigDecimal.ZERO);
        assertNull(mapper.toResponse(cartNullItems).items());
    }

    @Test
    void categoryWebMapper_mapsAllAndNulls() {
        CategoryWebMapper mapper = new CategoryWebMapperImpl();
        assertNull(mapper.toCommand(null));
        assertNull(mapper.toResponse((CategoryResult) null));
        assertNull(mapper.toResponse((List<CategoryResult>) null));

        assertNotNull(mapper.toCommand(new CategoryCreateRequest("Tech", "Desc")));
        CategoryResult res = new CategoryResult("cat1", "Tech", "tech", "Desc", Instant.now());
        assertEquals("tech", mapper.toResponse(res).slug());
        assertEquals(1, mapper.toResponse(List.of(res)).size());
    }

    @Test
    void favoriteWebMapper_mapsAllAndNulls() {
        FavoriteWebMapper mapper = new FavoriteWebMapperImpl();
        assertNull(mapper.toResponse(null));

        FavoriteItemResult item = new FavoriteItemResult("p1", "Prod", BigDecimal.TEN, true);
        assertTrue(mapper.toResponse(item).isActive());

        PageResult<FavoriteItemResult> page = new PageResult<>(List.of(item), 0, 10, 1, 1);
        assertEquals(1, mapper.toPageResponse(page).content().size());
    }

    @Test
    void orderWebMapper_mapsAllAndNulls() {
        OrderWebMapper mapper = new OrderWebMapperImpl();
        assertNull(mapper.toCommand(null));
        assertNull(mapper.toResponse((CheckoutResult) null));
        assertNull(mapper.toResponse((CheckoutItemResult) null));
        assertNull(mapper.toResponse((BuyerOrderResult) null));
        assertNull(mapper.toResponse((BuyerOrderItemResult) null));
        assertNull(mapper.toResponse((SellerOrderResult) null));
        assertNull(mapper.toResponse((SellerOrderItemResult) null));

        assertNotNull(mapper.toCommand(new CheckoutRequest("PIX")));

        Instant now = Instant.now();
        CheckoutItemResult ci = new CheckoutItemResult(
                "p1", "b1", "Prod", "Desc", "img", "cat", BigDecimal.TEN, 1, BigDecimal.TEN, now);
        CheckoutResult cr = new CheckoutResult(
                "o1", "b1", "CONFIRMED", "APPROVED", "PIX", List.of(ci), BigDecimal.TEN, now);
        assertEquals("o1", mapper.toResponse(cr).id());
        assertNull(mapper.toResponse(new CheckoutResult("o2", "b1", null, null, null, null, null, null)).items());

        BuyerOrderItemResult boi = new BuyerOrderItemResult(
                "p1", "s1", "Prod", "Desc", "img", "cat", BigDecimal.TEN, 1, BigDecimal.TEN, now);
        BuyerOrderResult bor = new BuyerOrderResult(
                "o1", "CONFIRMED", "APPROVED", List.of(boi), BigDecimal.TEN, now);
        assertEquals(1, mapper.toBuyerPageResponse(new PageResult<>(List.of(bor), 0, 10, 1, 1)).content().size());
        assertNull(mapper.toResponse(new BuyerOrderResult("o2", null, null, null, null, null)).itens());

        SellerOrderItemResult soi = new SellerOrderItemResult(
                "p1", "Prod", "Desc", "img", "cat", 1, BigDecimal.TEN, BigDecimal.TEN, now);
        SellerOrderResult sor = new SellerOrderResult(
                "o1", now, "CONFIRMED", "APPROVED", List.of(soi), BigDecimal.TEN);
        assertEquals(1, mapper.toSellerPageResponse(new PageResult<>(List.of(sor), 0, 10, 1, 1)).content().size());
        assertNull(mapper.toResponse(new SellerOrderResult("o2", null, null, null, null, null)).sellerItems());
    }

    @Test
    void productWebMapper_mapsAllAndQueriesAndNulls() {
        ProductWebMapper mapper = new ProductWebMapperImpl();
        assertNull(mapper.toCommand((ProductCreateRequest) null));
        assertNull(mapper.toCommand((ProductUpdateRequest) null));
        assertNull(mapper.toCommand((ProductPatchRequest) null));
        assertNull(mapper.toResponse((ProductResult) null));
        assertNull(mapper.toResponse((ProductDetailResult) null));
        assertNull(mapper.toResponse((ProductImagesResult) null));
        assertNull(mapper.toResponse((SellerSummary) null));

        assertNotNull(mapper.toCommand(new ProductCreateRequest("N", "D", BigDecimal.TEN, 5)));
        assertNotNull(mapper.toCommand(new ProductUpdateRequest("N", "D", BigDecimal.TEN, 5, true)));
        assertNotNull(mapper.toCommand(new ProductPatchRequest("N", "D", BigDecimal.TEN, 5, false)));

        Instant now = Instant.now();
        SellerSummary seller = new SellerSummary("s1", "Loja");
        ProductResult pr = new ProductResult("p1", "N", "D", BigDecimal.TEN, 5, true, "s1");
        assertEquals("p1", mapper.toResponse(pr).id());

        ProductDetailResult pdr = new ProductDetailResult(
                "p1", "N", "D", BigDecimal.TEN, 5, true, List.of("img"), "cat", now, seller, 4.5, 2);
        assertEquals("s1", mapper.toResponse(pdr).seller().id());
        assertNull(mapper.toResponse(new ProductDetailResult(
                "p2", "N", "D", BigDecimal.TEN, 5, true, null, "cat", now, null, 0.0, 0)).seller());

        ProductImagesResult pir = new ProductImagesResult("p1", List.of("img1"));
        assertEquals(1, mapper.toResponse(pir).images().size());
        assertNull(mapper.toResponse(new ProductImagesResult("p2", null)).images());

        ProductSearchQuery q1 = mapper.toQuery(Map.of(
                "filter[name]", "  ",
                "filter[category]", "tech",
                "filter[sellerId]", "s1",
                "filter[minPrice]", "10.50",
                "filter[maxPrice]", " ",
                "filter[minRating]", "4",
                "sort", "name,-price, ,createdAt",
                "page[number]", "2",
                "page[size]", "20"
        ));
        assertNull(q1.filter().name());
        assertEquals("tech", q1.filter().category());
        assertEquals(3, q1.sort().size());
        assertEquals(SortField.NAME, q1.sort().get(0).field());
        assertEquals(1, q1.page());
        assertEquals(20, q1.size());

        ProductSearchQuery qEmptySort = mapper.toQuery(Map.of("sort", " , "));
        assertEquals(SortField.CREATED_AT, qEmptySort.sort().get(0).field());

        ProductSearchQuery qDefault = mapper.toQuery(Map.of());
        assertEquals(0, qDefault.page());
        assertEquals(10, qDefault.size());

        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("unknown", "1")));
        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("sort", "rating")));
        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("page[number]", "abc")));
        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("page[number]", "0")));
        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("page[size]", "101")));
        assertThrows(InvalidQueryParameterException.class, () -> mapper.toQuery(Map.of("filter[minPrice]", "bad")));

        ProductDetailResult pdrNoSeller = new ProductDetailResult(
                "p2", "N2", "D", BigDecimal.TEN, 5, true, List.of(), "cat", now, null, 0.0, 0);
        PageResult<ProductDetailResult> pageMiddle = new PageResult<>(List.of(pdr, pdrNoSeller), 1, 2, 3, 6);
        ProductListResponse listRes = mapper.toListResponse(
                pageMiddle, Map.of("filter[category]", "cat", "page[number]", "2"));
        assertNotNull(listRes.links().prev());
        assertNotNull(listRes.links().next());
        assertNull(listRes.data().get(1).relationships().seller().data().id());

        PageResult<ProductDetailResult> pageSingle = new PageResult<>(List.of(pdr), 0, 10, 1, 1);
        ProductListResponse singleRes = mapper.toListResponse(pageSingle, Map.of());
        assertNull(singleRes.links().prev());
        assertNull(singleRes.links().next());
    }

    @Test
    void reviewWebMapper_mapsAllAndNulls() {
        ReviewWebMapper mapper = new ReviewWebMapperImpl();
        assertNull(mapper.toCommand(null));
        assertNull(mapper.toResponse((ReviewResult) null));
        assertNull(mapper.toResponse((ReviewAuthor) null));

        assertEquals(5, mapper.toCommand(new ReviewCreateRequest(5, "Nice")).rating());
        ReviewResult rr = new ReviewResult("r1", "p1", new ReviewAuthor("u1", "Ana"), 5, "Nice", 2, true, Instant.now());
        assertEquals("Ana", mapper.toResponse(rr).author().name());
        assertNull(mapper.toResponse(new ReviewResult("r2", "p1", null, 4, "Ok", 0, false, Instant.now())).author());
        assertEquals(1, mapper.toPageResponse(new PageResult<>(List.of(rr), 0, 10, 1, 1)).content().size());
    }

    @Test
    void sellerApplicationWebMapper_mapsAllAndNulls() {
        SellerApplicationWebMapper mapper = new SellerApplicationWebMapperImpl();
        assertNull(mapper.toCommand(null));
        assertNull(mapper.toResponse((SellerApplicationResult) null));

        assertNotNull(mapper.toCommand(new SellerApplicationRequest("Loja", "Desc")));
        SellerApplicationResult sar = new SellerApplicationResult(
                "sa1", "u1", "Ana", "Loja", "Desc", "PENDING", null, null, null, Instant.now());
        assertEquals("sa1", mapper.toResponse(sar).id());
        assertEquals(1, mapper.toPageResponse(new PageResult<>(List.of(sar), 0, 10, 1, 1)).content().size());
    }

    @Test
    void userWebMapper_mapsAllAndNulls() {
        UserWebMapper mapper = new UserWebMapperImpl();
        assertNull(mapper.toCommand((UserRegisterRequest) null));
        assertNull(mapper.toCommand((LoginRequest) null));
        assertNull(mapper.toCommand((UpdateProfileRequest) null));
        assertNull(mapper.toCommand((UpdatePasswordRequest) null));
        assertNull(mapper.toResponse((LoginResult) null));
        assertNull(mapper.toResponse((UserResult) null));
        assertNull(mapper.toResponse((UserSummary) null));

        assertNotNull(mapper.toCommand(new UserRegisterRequest("Ana", "a@b.com", "123456")));
        assertNotNull(mapper.toCommand(new LoginRequest("a@b.com", "123456")));
        assertNotNull(mapper.toCommand(new UpdateProfileRequest("Ana")));
        assertNotNull(mapper.toCommand(new UpdatePasswordRequest("new123")));

        Instant now = Instant.now();
        UserSummary summary = new UserSummary("u1", "Ana", "a@b.com", "CONSUMER");
        UserResult ur = new UserResult("u1", "Ana", "a@b.com", "CONSUMER", now, null);
        LoginResult lr = new LoginResult("tok", "Bearer", now, summary);
        assertEquals("Bearer", mapper.toResponse(lr).tipoToken());
        assertNull(mapper.toResponse(new LoginResult("tok", "Bearer", now, null)).user());
        assertEquals("u1", mapper.toResponse(ur).id());
        assertEquals("Ana", mapper.toResponse(summary).name());
    }
}
