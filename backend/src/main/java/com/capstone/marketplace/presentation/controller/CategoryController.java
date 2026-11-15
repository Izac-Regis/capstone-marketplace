package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.CategoryUseCase;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.category.CategoryCreateRequest;
import com.capstone.marketplace.presentation.dto.category.CategoryResponse;
import com.capstone.marketplace.presentation.mapper.CategoryWebMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/v1")
@RequiredArgsConstructor
@Tag(name = "Categorias", description = "Consulta pública de categorias e criação restrita ao administrador")
public class CategoryController {

    private final CategoryUseCase categoryUseCase;
    private final CategoryWebMapper mapper;

    @GetMapping("/categories")
    @Operation(summary = "Listar categorias", description = "Endpoint público")
    public ResponseEntity<List<CategoryResponse>> listCategories() {
        return ResponseEntity.ok(mapper.toResponse(categoryUseCase.listCategories()));
    }

    @PostMapping("/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Criar categoria", description = "Requer papel de administrador (ADMIN)")
    public ResponseEntity<CategoryResponse> createCategory(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CategoryCreateRequest request) {
        CategoryResponse response = mapper.toResponse(
                categoryUseCase.createCategory(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}

