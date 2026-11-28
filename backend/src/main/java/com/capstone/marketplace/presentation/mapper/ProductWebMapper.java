package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.application.dto.product.SortField;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.presentation.dto.jsonapi.PageLinks;
import com.capstone.marketplace.presentation.dto.jsonapi.PageMeta;
import com.capstone.marketplace.presentation.dto.jsonapi.ResourceIdentifier;
import com.capstone.marketplace.presentation.dto.product.ProductAttributes;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductImagesResponse;
import com.capstone.marketplace.presentation.dto.product.ProductListResponse;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductResource;
import com.capstone.marketplace.presentation.dto.product.ProductSellerSummary;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Mapper(componentModel = "spring")
public interface ProductWebMapper {

    Set<String> ALLOWED_PARAMS = Set.of(
            "filter[name]", "filter[category]", "filter[sellerId]",
            "filter[minPrice]", "filter[maxPrice]", "filter[minRating]",
            "sort", "page[number]", "page[size]");

    CreateProductCommand toCommand(ProductCreateRequest request);

    @Mapping(target = "active", source = "isActive")
    UpdateProductCommand toCommand(ProductUpdateRequest request);

    @Mapping(target = "active", source = "isActive")
    PatchProductCommand toCommand(ProductPatchRequest request);

    @Mapping(target = "isActive", source = "active")
    ProductCreateResponse toResponse(ProductResult result);

    @Mapping(target = "isActive", source = "active")
    ProductDetailResponse toResponse(ProductDetailResult result);

    ProductImagesResponse toResponse(ProductImagesResult result);

    ProductSellerSummary toResponse(SellerSummary summary);

    default ProductSearchQuery toQuery(Map<String, String> params) {
        for (String key : params.keySet()) {
            if (!ALLOWED_PARAMS.contains(key)) {
                throw new InvalidQueryParameterException(key, "Unknown parameter: '" + key + "'");
            }
        }

        String name = blankToNull(params.get("filter[name]"));
        String category = blankToNull(params.get("filter[category]"));
        String sellerId = blankToNull(params.get("filter[sellerId]"));
        BigDecimal minPrice = parseBigDecimal(params, "filter[minPrice]");
        BigDecimal maxPrice = parseBigDecimal(params, "filter[maxPrice]");
        Integer minRating = params.get("filter[minRating]") == null
                ? null
                : parseIntParam(params, "filter[minRating]", 1, 1, 5);
        ProductFilter filter = new ProductFilter(name, category, sellerId, minPrice, maxPrice, minRating);

        List<SortCriteria> sort = parseSort(params.get("sort"));

        int pageNumber = parseIntParam(params, "page[number]", 1, 1, Integer.MAX_VALUE);
        int pageSize = parseIntParam(params, "page[size]", 10, 1, 100);

        return new ProductSearchQuery(filter, sort, pageNumber - 1, pageSize);
    }

    default ProductListResponse toListResponse(PageResult<ProductDetailResult> result, Map<String, String> params) {
        int currentPage1 = result.currentPage() + 1;
        int totalPages = result.totalPages();

        PageMeta meta = new PageMeta(
                result.totalElements(), totalPages, currentPage1, result.pageSize());

        String prev = currentPage1 > 1 ? buildLink(params, currentPage1 - 1, result.pageSize()) : null;
        String next = currentPage1 < totalPages ? buildLink(params, currentPage1 + 1, result.pageSize()) : null;

        PageLinks links = new PageLinks(
                buildLink(params, currentPage1, result.pageSize()),
                buildLink(params, 1, result.pageSize()),
                prev,
                next,
                buildLink(params, totalPages, result.pageSize()));

        List<ProductResource> data = result.content().stream()
                .map(this::toResource)
                .toList();

        return new ProductListResponse(data, meta, links);
    }

    private ProductResource toResource(ProductDetailResult r) {
        ProductAttributes attributes = new ProductAttributes(
                r.name(), r.description(), r.price(), r.stock(),
                r.category(), r.images(), r.createdAt(),
                r.ratingAverage(), r.ratingCount());

        ResourceIdentifier sellerIdentifier = new ResourceIdentifier(
                "users", r.seller() != null ? r.seller().id() : null);
        ProductResource.Relationships relationships =
                new ProductResource.Relationships(new ProductResource.SellerData(sellerIdentifier));

        ProductResource.Links selfLink = new ProductResource.Links("/v1/products/" + r.id());

        return new ProductResource("products", r.id(), attributes, relationships, selfLink);
    }

    private static String buildLink(Map<String, String> params, int pageNumber, int pageSize) {
        StringBuilder sb = new StringBuilder("/v1/products?");
        params.entrySet().stream()
                .filter(e -> !e.getKey().equals("page[number]") && !e.getKey().equals("page[size]"))
                .forEach(e -> sb.append(e.getKey())
                        .append("=")
                        .append(URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
                        .append("&"));
        sb.append("page[size]=").append(pageSize).append("&page[number]=").append(pageNumber);
        return sb.toString();
    }

    private static List<SortCriteria> parseSort(String sortParam) {
        if (sortParam == null || sortParam.isBlank()) {
            return List.of(new SortCriteria(SortField.CREATED_AT, true));
        }
        List<SortCriteria> result = new ArrayList<>();
        for (String part : sortParam.split(",")) {
            part = part.strip();
            if (part.isEmpty()) {
                continue;
            }
            boolean desc = part.startsWith("-");
            String fieldName = desc ? part.substring(1) : part;
            SortField field = switch (fieldName) {
                case "name" -> SortField.NAME;
                case "price" -> SortField.PRICE;
                case "createdAt" -> SortField.CREATED_AT;
                default -> throw new InvalidQueryParameterException("sort",
                        "Invalid sort field: '" + fieldName + "'. Allowed: name, price, createdAt");
            };
            result.add(new SortCriteria(field, desc));
        }
        return result.isEmpty() ? List.of(new SortCriteria(SortField.CREATED_AT, true)) : result;
    }

    private static int parseIntParam(Map<String, String> params, String key, int defaultValue, int min, int max) {
        String value = params.get(key);
        if (value == null) {
            return defaultValue;
        }
        int parsed;
        try {
            parsed = Integer.parseInt(value.strip());
        } catch (NumberFormatException e) {
            throw new InvalidQueryParameterException(key, "'" + key + "' must be a valid integer");
        }
        if (parsed < min || parsed > max) {
            throw new InvalidQueryParameterException(key,
                    "'" + key + "' must be between " + min + " and " + max);
        }
        return parsed;
    }

    private static BigDecimal parseBigDecimal(Map<String, String> params, String key) {
        String value = params.get(key);
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return new BigDecimal(value.strip());
        } catch (NumberFormatException e) {
            throw new InvalidQueryParameterException(key, "'" + key + "' must be a valid decimal number");
        }
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }
}
