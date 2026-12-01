package com.capstone.marketplace.infrastructure.security;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ForbiddenReasonTest {

    @Test
    void resolve_coversAllRouteAndMethodBranches() {
        assertEquals(ForbiddenReason.ADMIN_ROLE_REQUIRED, req("GET", "/v1/admin", ""));
        assertEquals(ForbiddenReason.ADMIN_ROLE_REQUIRED, req("PATCH", "/v1/admin/users/1", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("POST", "/v1/products", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("PUT", "/v1/products/p1", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("PATCH", "/v1/products/p1", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("POST", "/v1/products/p1/images", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("DELETE", "/v1/products/p1/images", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("GET", "/v1/orders/seller", ""));
        assertEquals(ForbiddenReason.SELLER_ROLE_REQUIRED, req("GET", "/v1/orders/seller/o1", ""));

        assertEquals(ForbiddenReason.GENERIC, req("GET", "/v1/products", ""));
        assertEquals(ForbiddenReason.GENERIC, req("DELETE", "/v1/products/p1", ""));
        assertEquals(ForbiddenReason.GENERIC, req("GET", "/v1/products/p1/images", ""));
        assertEquals(ForbiddenReason.GENERIC, req("POST", "/v1/orders/seller", ""));
        assertEquals(ForbiddenReason.GENERIC, req("GET", "/api/v1/other/", "/api"));
        assertEquals(ForbiddenReason.ADMIN_ROLE_REQUIRED, req("GET", "/api/v1/admin/", "/api"));
        assertEquals(ForbiddenReason.GENERIC, req("GET", "/", ""));
    }

    private static ForbiddenReason req(String method, String uri, String contextPath) {
        MockHttpServletRequest request = new MockHttpServletRequest(method, uri);
        request.setContextPath(contextPath);
        return ForbiddenReason.resolve(request);
    }
}
