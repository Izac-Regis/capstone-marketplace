package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.category.CreateCategoryCommand;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.repository.CategoryRepository;

import java.text.Normalizer;
import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

public class CategoryService {

    private static final int NAME_MIN_LENGTH = 2;
    private static final int NAME_MAX_LENGTH = 100;

    private final CategoryRepository categoryRepository;
    private final Clock clock;

    public CategoryService(CategoryRepository categoryRepository) {
        this(categoryRepository, Clock.systemUTC());
    }

    public CategoryService(CategoryRepository categoryRepository, Clock clock) {
        this.categoryRepository = categoryRepository;
        this.clock = clock;
    }

    public List<CategoryResult> listCategories() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName, String.CASE_INSENSITIVE_ORDER))
                .map(CategoryService::toResult)
                .toList();
    }

    public CategoryResult createCategory(String adminId, CreateCategoryCommand command) {
        String name = validateName(command.name());
        String slug = slugify(name);

        if (categoryRepository.existsBySlug(slug)) {
            throw new ConflictException("CATEGORY_ALREADY_EXISTS", "Já existe uma categoria com este nome.");
        }

        Instant now = Instant.now(clock);
        Category category = Category.builder()
                .name(name)
                .slug(slug)
                .description(command.description())
                .createdBy(adminId)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResult(categoryRepository.save(category));
    }

    private static String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new BadRequestException("INVALID_CATEGORY_NAME", "O nome da categoria é obrigatório.");
        }
        String normalized = name.trim();
        if (normalized.length() < NAME_MIN_LENGTH || normalized.length() > NAME_MAX_LENGTH) {
            throw new BadRequestException(
                    "INVALID_CATEGORY_NAME",
                    "O nome da categoria deve ter entre " + NAME_MIN_LENGTH + " e " + NAME_MAX_LENGTH + " caracteres."
            );
        }
        return normalized;
    }

    static String slugify(String value) {
        String withoutAccents = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return withoutAccents.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }

    private static CategoryResult toResult(Category category) {
        return new CategoryResult(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getCreatedAt());
    }
}

