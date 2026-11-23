package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.UserRepository;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

public class ProductService {

    public static final int MAX_IMAGES_PER_PRODUCT = 10;
    public static final long MAX_IMAGE_SIZE_BYTES = 5L * 1024 * 1024;
    private static final Map<String, String> ALLOWED_IMAGE_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ImageStoragePort imageStoragePort;
    private final Clock clock;

    public ProductService(ProductRepository productRepository, UserRepository userRepository) {
        this(productRepository, userRepository, null, Clock.systemUTC());
    }

    public ProductService(ProductRepository productRepository, UserRepository userRepository, Clock clock) {
        this(productRepository, userRepository, null, clock);
    }

    public ProductService(ProductRepository productRepository, UserRepository userRepository,
                          ImageStoragePort imageStoragePort) {
        this(productRepository, userRepository, imageStoragePort, Clock.systemUTC());
    }

    public ProductService(ProductRepository productRepository, UserRepository userRepository,
                          ImageStoragePort imageStoragePort, Clock clock) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.imageStoragePort = imageStoragePort;
        this.clock = clock;
    }

    public PageResult<ProductDetailResult> listProducts(ProductSearchQuery query) {
        ProductFilter filter = query.filter();

        if (filter.minPrice() != null && filter.maxPrice() != null
                && filter.minPrice().compareTo(filter.maxPrice()) > 0) {
            throw new InvalidQueryParameterException(
                    "filter[minPrice]", "minPrice cannot be greater than maxPrice");
        }

        PageResult<Product> page = productRepository.findByFilter(
                filter, query.sort(), query.page(), query.size());

        Set<String> sellerIds = page.content().stream()
                .map(Product::getSellerId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<String, String> sellerNames = userRepository.findAllByIds(sellerIds).stream()
                .collect(Collectors.toMap(User::getId, User::getName));

        List<ProductDetailResult> results = page.content().stream()
                .map(p -> toDetailResult(p, sellerNames))
                .toList();

        return new PageResult<>(results, page.currentPage(), page.pageSize(),
                page.totalPages(), page.totalElements());
    }

    public ProductDetailResult getProductById(String productId) {
        Product product = productRepository.findByIdAndStatus(productId, Product.ProductStatus.ACTIVE)
                .orElseThrow(ProductService::productNotFound);

        Map<String, String> sellerNames = product.getSellerId() == null
                ? Map.of()
                : userRepository.findById(product.getSellerId())
                        .map(seller -> Map.of(seller.getId(), seller.getName()))
                        .orElse(Map.of());

        return toDetailResult(product, sellerNames);
    }

    public ProductResult createProduct(String sellerId, CreateProductCommand command) {
        Instant now = Instant.now(clock);
        Product product = Product.builder()
                .sellerId(sellerId)
                .name(validateName(command.name()))
                .description(command.description())
                .price(command.price())
                .stock(command.stock())
                .images(List.of())
                .status(Product.ProductStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResult(productRepository.save(product));
    }

    public ProductResult updateProduct(String productId, String sellerId, UpdateProductCommand command) {
        Product product = loadOwnedProduct(productId, sellerId);

        product.setName(validateName(command.name()));
        product.setDescription(command.description());
        product.setPrice(command.price());
        product.setStock(command.stock());
        product.setStatus(toStatus(command.active()));
        product.setUpdatedAt(Instant.now(clock));

        return toResult(productRepository.save(product));
    }

    public ProductResult patchProduct(String productId, String sellerId, PatchProductCommand command) {
        Product product = loadOwnedProduct(productId, sellerId);

        if (command.name() != null) {
            product.setName(validateName(command.name()));
        }
        if (command.description() != null) {
            product.setDescription(command.description());
        }
        if (command.price() != null) {
            product.setPrice(command.price());
        }
        if (command.stock() != null) {
            product.setStock(command.stock());
        }
        if (command.active() != null) {
            product.setStatus(toStatus(command.active()));
        }
        product.setUpdatedAt(Instant.now(clock));

        return toResult(productRepository.save(product));
    }

    public ProductImagesResult uploadProductImages(String productId, String sellerId, List<ImageUploadCommand> files) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("EMPTY_IMAGE_LIST", "Envie pelo menos uma imagem.");
        }
        Product product = loadOwnedProduct(productId, sellerId);

        List<String> currentImages = product.getImages() != null
                ? new ArrayList<>(product.getImages())
                : new ArrayList<>();

        if (currentImages.size() + files.size() > MAX_IMAGES_PER_PRODUCT) {
            throw new BadRequestException(
                    "MAX_PRODUCT_IMAGES_EXCEEDED",
                    "Um produto pode ter no máximo " + MAX_IMAGES_PER_PRODUCT + " imagens.");
        }

        List<String> extensions = new ArrayList<>(files.size());
        for (ImageUploadCommand file : files) {
            extensions.add(validateImageFile(file));
        }

        for (int i = 0; i < files.size(); i++) {
            ImageUploadCommand file = files.get(i);
            String objectKey = "products/" + productId + "/" + UUID.randomUUID() + "." + extensions.get(i);
            String imageUrl = imageStoragePort.upload(objectKey, file.content(), file.size(), file.contentType());
            currentImages.add(imageUrl);
        }

        product.setImages(currentImages);
        product.setUpdatedAt(Instant.now(clock));
        Product saved = productRepository.save(product);
        return new ProductImagesResult(saved.getId(), saved.getImages());
    }

    public ProductImagesResult deleteProductImage(String productId, String sellerId, String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            throw new BadRequestException("INVALID_IMAGE_URL", "A URL da imagem é obrigatória.");
        }
        Product product = loadOwnedProduct(productId, sellerId);

        List<String> currentImages = product.getImages() != null
                ? new ArrayList<>(product.getImages())
                : new ArrayList<>();

        if (!currentImages.remove(imageUrl)) {
            throw new ResourceNotFoundException("PRODUCT_IMAGE_NOT_FOUND", "Imagem não encontrada neste produto.");
        }

        product.setImages(currentImages);
        product.setUpdatedAt(Instant.now(clock));
        Product saved = productRepository.save(product);

        String objectKey = imageStoragePort != null ? imageStoragePort.extractObjectKey(imageUrl) : null;
        if (objectKey != null) {
            imageStoragePort.delete(objectKey);
        }
        return new ProductImagesResult(saved.getId(), saved.getImages());
    }

    private static String validateImageFile(ImageUploadCommand file) {
        if (file == null || file.size() <= 0 || file.content() == null) {
            throw new BadRequestException("EMPTY_IMAGE_FILE", "Arquivo de imagem vazio ou inválido.");
        }
        if (file.size() > MAX_IMAGE_SIZE_BYTES) {
            throw new BadRequestException("IMAGE_TOO_LARGE", "Cada imagem deve ter no máximo 5 MB.");
        }
        String normalizedType = file.contentType() == null
                ? ""
                : file.contentType().toLowerCase(Locale.ROOT).trim();
        String extension = ALLOWED_IMAGE_TYPES.get(normalizedType);
        if (extension == null) {
            throw new BadRequestException(
                    "INVALID_IMAGE_TYPE",
                    "Formato de imagem não suportado. Use JPEG, PNG ou WebP.");
        }
        return extension;
    }

    /**
     * Carrega o produto e garante que o vendedor autenticado é o seu dono.
     * A identidade do vendedor vem sempre do token (nunca do corpo da requisição).
     */
    private Product loadOwnedProduct(String productId, String sellerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(ProductService::productNotFound);

        if (sellerId == null || !sellerId.equals(product.getSellerId())) {
            throw new ForbiddenException(
                    "PRODUCT_OWNERSHIP_REQUIRED",
                    "Somente o vendedor que cadastrou o produto pode editá-lo."
            );
        }
        return product;
    }

    private static String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new BadRequestException("INVALID_PRODUCT_NAME", "O nome do produto é obrigatório.");
        }
        return name.trim();
    }

    private static Product.ProductStatus toStatus(Boolean active) {
        return Boolean.FALSE.equals(active) ? Product.ProductStatus.INACTIVE : Product.ProductStatus.ACTIVE;
    }

    private static ResourceNotFoundException productNotFound() {
        return new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado.");
    }

    private static ProductResult toResult(Product p) {
        return new ProductResult(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getPrice(),
                p.getStock(),
                p.getStatus() == Product.ProductStatus.ACTIVE,
                p.getSellerId());
    }

    private ProductDetailResult toDetailResult(Product p, Map<String, String> sellerNames) {
        return new ProductDetailResult(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getPrice(),
                p.getStock(),
                p.getStatus() == Product.ProductStatus.ACTIVE,
                p.getImages(),
                p.getCategory(),
                p.getCreatedAt(),
                new SellerSummary(p.getSellerId(), sellerNames.getOrDefault(p.getSellerId(), "")));
    }
}
