package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.category.CreateCategoryCommand;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.repository.CategoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Test
    void listCategories_sortsCaseInsensitively() {
        CategoryService service = new CategoryService(categoryRepository);
        Category b = Category.builder().id("2").name("Moda").slug("moda").build();
        Category a = Category.builder().id("1").name("eletrônicos").slug("eletronicos").build();
        when(categoryRepository.findAll()).thenReturn(List.of(b, a));

        List<CategoryResult> result = service.listCategories();
        assertEquals(2, result.size());
        assertEquals("eletrônicos", result.get(0).name());
        assertEquals("Moda", result.get(1).name());
    }

    @Test
    void createCategory_savesWhenValidAndUnique() {
        Clock fixed = Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);
        CategoryService service = new CategoryService(categoryRepository, fixed);

        when(categoryRepository.existsBySlug("casa-e-cozinha")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> {
            Category c = inv.getArgument(0);
            c.setId("cat-1");
            return c;
        });

        CategoryResult result = service.createCategory("admin-1", new CreateCategoryCommand(" Casa e Cozinha ", "Desc"));
        assertEquals("cat-1", result.id());
        assertEquals("casa-e-cozinha", result.slug());
        assertEquals("Casa e Cozinha", result.name());
    }

    @Test
    void createCategory_throwsOnInvalidNameOrDuplicateSlug() {
        CategoryService service = new CategoryService(categoryRepository);

        assertThrows(BadRequestException.class,
                () -> service.createCategory("a1", new CreateCategoryCommand(null, "d")));
        assertThrows(BadRequestException.class,
                () -> service.createCategory("a1", new CreateCategoryCommand("   ", "d")));
        assertThrows(BadRequestException.class,
                () -> service.createCategory("a1", new CreateCategoryCommand("A", "d")));
        assertThrows(BadRequestException.class,
                () -> service.createCategory("a1", new CreateCategoryCommand("A".repeat(101), "d")));

        when(categoryRepository.existsBySlug("livros")).thenReturn(true);
        assertThrows(ConflictException.class,
                () -> service.createCategory("a1", new CreateCategoryCommand("Livros", "d")));
    }
}
