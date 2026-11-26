package com.capstone.marketplace.infrastructure.security;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Traduz uma negação de acesso (403) no nível de rota em um código de erro legível pelo cliente,
 * indicando qual papel é exigido pelo endpoint.
 */
record ForbiddenReason(String code, String message) {

    static final ForbiddenReason ADMIN_ROLE_REQUIRED = new ForbiddenReason(
            "ADMIN_ROLE_REQUIRED", "Operação permitida somente para administradores.");

    static final ForbiddenReason SELLER_ROLE_REQUIRED = new ForbiddenReason(
            "SELLER_ROLE_REQUIRED", "Operação permitida somente para vendedores.");

    static final ForbiddenReason GENERIC = new ForbiddenReason(
            "FORBIDDEN", "Usuário autenticado sem permissão para a operação.");

    static ForbiddenReason resolve(HttpServletRequest request) {
        String path = pathWithinApplication(request);
        String method = request.getMethod();

        if (path.startsWith("/v1/admin/") || path.equals("/v1/admin")) {
            return ADMIN_ROLE_REQUIRED;
        }
        boolean productManagement = ("POST".equals(method) && path.equals("/v1/products"))
                || (("PUT".equals(method) || "PATCH".equals(method)) && path.matches("/v1/products/[^/]+"))
                || (("POST".equals(method) || "DELETE".equals(method)) && path.matches("/v1/products/[^/]+/images"));
        boolean sellerOrders = "GET".equals(method)
                && (path.equals("/v1/orders/seller") || path.matches("/v1/orders/seller/[^/]+"));
        if (productManagement || sellerOrders) {
            return SELLER_ROLE_REQUIRED;
        }
        return GENERIC;
    }

    private static String pathWithinApplication(HttpServletRequest request) {
        String uri = request.getRequestURI();
        String contextPath = request.getContextPath();
        String path = (contextPath != null && !contextPath.isEmpty() && uri.startsWith(contextPath))
                ? uri.substring(contextPath.length())
                : uri;
        return path.endsWith("/") && path.length() > 1 ? path.substring(0, path.length() - 1) : path;
    }
}

