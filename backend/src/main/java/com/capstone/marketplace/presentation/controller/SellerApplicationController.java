package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.SellerApplicationUseCase;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRejectRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationResponse;
import com.capstone.marketplace.presentation.mapper.SellerApplicationWebMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1")
@RequiredArgsConstructor
@Tag(name = "Solicitações de vendedor", description = "Pedido do papel de vendedor e aprovação pelo administrador")
public class SellerApplicationController {

    private final SellerApplicationUseCase useCase;
    private final SellerApplicationWebMapper mapper;

    @PostMapping("/seller-applications")
    @Operation(summary = "Solicitar papel de vendedor", description = "Requer autenticação")
    public ResponseEntity<SellerApplicationResponse> apply(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SellerApplicationRequest request) {
        SellerApplicationResponse response = mapper.toResponse(
                useCase.apply(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/seller-applications/me")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Consultar minha solicitação de vendedor", description = "Retorna a solicitação mais recente ou null quando o usuário nunca solicitou")
    public ResponseEntity<SellerApplicationResponse> getMyApplication(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(mapper.toResponse(useCase.findMyApplication(principal.getId())));
    }

    @GetMapping("/admin/seller-applications")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Listar solicitações de vendedor", description = "Requer papel de administrador (ADMIN)")
    public ResponseEntity<PageResponse<SellerApplicationResponse>> listApplications(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(mapper.toPageResponse(useCase.listApplications(status, page, size)));
    }

    @PatchMapping("/admin/seller-applications/{applicationId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Aprovar solicitação de vendedor", description = "Concede o papel SELLER ao solicitante")
    public ResponseEntity<SellerApplicationResponse> approve(
            @PathVariable String applicationId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(mapper.toResponse(useCase.approve(applicationId, principal.getId())));
    }

    @PatchMapping("/admin/seller-applications/{applicationId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Rejeitar solicitação de vendedor")
    public ResponseEntity<SellerApplicationResponse> reject(
            @PathVariable String applicationId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) SellerApplicationRejectRequest request) {
        String reason = request == null ? null : request.reason();
        return ResponseEntity.ok(mapper.toResponse(useCase.reject(applicationId, principal.getId(), reason)));
    }
}

