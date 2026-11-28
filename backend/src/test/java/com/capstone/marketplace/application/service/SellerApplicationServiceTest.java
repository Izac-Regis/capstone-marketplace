package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.seller.CreateSellerApplicationCommand;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.SellerApplication;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.SellerApplicationRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SellerApplicationServiceTest {

    private static final Instant NOW = Instant.parse("2026-01-15T10:00:00Z");

    @Mock
    private SellerApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    private SellerApplicationService service() {
        return new SellerApplicationService(
                applicationRepository, userRepository, Clock.fixed(NOW, ZoneOffset.UTC));
    }

    private static User consumer(String id) {
        return User.builder()
                .id(id)
                .name("Izac")
                .email("izac@example.com")
                .roles(List.of(User.Role.CONSUMER))
                .build();
    }

    private static SellerApplication pending(String id, String userId) {
        return SellerApplication.builder()
                .id(id)
                .userId(userId)
                .storeName("Loja do Izac")
                .status(SellerApplication.Status.PENDING)
                .createdAt(NOW)
                .updatedAt(NOW)
                .build();
    }

    @Test
    @DisplayName("apply: cria solicitação PENDING com nome normalizado e datas preenchidas")
    void apply_validRequest_createsPendingApplication() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1")));
        when(applicationRepository.existsByUserIdAndStatus("user-1", SellerApplication.Status.PENDING))
                .thenReturn(false);
        when(applicationRepository.save(any(SellerApplication.class))).thenAnswer(invocation -> {
            SellerApplication application = invocation.getArgument(0);
            application.setId("app-1");
            return application;
        });

        SellerApplicationResult result = service().apply(
                "user-1", new CreateSellerApplicationCommand("  Loja do Izac  ", "Vendo coisas"));

        assertThat(result.id()).isEqualTo("app-1");
        assertThat(result.applicantName()).isEqualTo("Izac");
        assertThat(result.storeName()).isEqualTo("Loja do Izac");
        assertThat(result.status()).isEqualTo("PENDING");
        assertThat(result.createdAt()).isEqualTo(NOW);

        ArgumentCaptor<SellerApplication> captor = ArgumentCaptor.forClass(SellerApplication.class);
        verify(applicationRepository).save(captor.capture());
        SellerApplication saved = captor.getValue();
        assertThat(saved.getStatus()).isEqualTo(SellerApplication.Status.PENDING);
        assertThat(saved.getStoreName()).isEqualTo("Loja do Izac");
        assertThat(saved.getCreatedAt()).isEqualTo(NOW);
        assertThat(saved.getUpdatedAt()).isEqualTo(NOW);
    }

    @Test
    @DisplayName("apply: rejeita nome vazio e nome fora do intervalo 2–120")
    void apply_invalidStoreName_throwsBadRequest() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1")));

        assertThatThrownBy(() -> service().apply(
                "user-1", new CreateSellerApplicationCommand("  ", null)))
                .isInstanceOf(BadRequestException.class)
                .hasFieldOrPropertyWithValue("code", "INVALID_STORE_NAME");

        assertThatThrownBy(() -> service().apply(
                "user-1", new CreateSellerApplicationCommand("A".repeat(121), null)))
                .isInstanceOf(BadRequestException.class)
                .hasFieldOrPropertyWithValue("code", "INVALID_STORE_NAME");

        verify(applicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("apply: usuário já SELLER não pode solicitar novamente")
    void apply_alreadySeller_throwsConflict() {
        User seller = consumer("user-1");
        seller.setRoles(List.of(User.Role.SELLER));
        when(userRepository.findById("user-1")).thenReturn(Optional.of(seller));

        assertThatThrownBy(() -> service().apply(
                "user-1", new CreateSellerApplicationCommand("Loja", null)))
                .isInstanceOf(ConflictException.class)
                .hasFieldOrPropertyWithValue("code", "ALREADY_SELLER");

        verify(applicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("apply: bloqueia solicitação pendente duplicada")
    void apply_pendingApplicationExists_throwsConflict() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1")));
        when(applicationRepository.existsByUserIdAndStatus("user-1", SellerApplication.Status.PENDING))
                .thenReturn(true);

        assertThatThrownBy(() -> service().apply(
                "user-1", new CreateSellerApplicationCommand("Loja", null)))
                .isInstanceOf(ConflictException.class)
                .hasFieldOrPropertyWithValue("code", "SELLER_APPLICATION_PENDING");

        verify(applicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("approve: acrescenta SELLER sem remover CONSUMER e registra revisão")
    void approve_pendingApplication_addsSellerRole() {
        User user = consumer("user-1");
        SellerApplication application = pending("app-1", "user-1");
        when(applicationRepository.findById("app-1")).thenReturn(Optional.of(application));
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(applicationRepository.save(application)).thenReturn(application);

        SellerApplicationResult result = service().approve("app-1", "admin-1");

        assertThat(result.status()).isEqualTo("APPROVED");
        assertThat(result.reviewedBy()).isEqualTo("admin-1");
        assertThat(result.reviewedAt()).isEqualTo(NOW);
        assertThat(user.getRoles()).containsExactly(User.Role.CONSUMER, User.Role.SELLER);
        assertThat(user.getUpdatedAt()).isEqualTo(NOW);
        verify(userRepository).save(user);
        verify(applicationRepository).save(application);
    }

    @Test
    @DisplayName("approve: não duplica o papel SELLER")
    void approve_userAlreadySeller_keepsSingleRole() {
        User user = consumer("user-1");
        user.setRoles(List.of(User.Role.CONSUMER, User.Role.SELLER));
        SellerApplication application = pending("app-1", "user-1");
        when(applicationRepository.findById("app-1")).thenReturn(Optional.of(application));
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(applicationRepository.save(application)).thenReturn(application);

        service().approve("app-1", "admin-1");

        assertThat(user.getRoles()).containsExactly(User.Role.CONSUMER, User.Role.SELLER);
    }

    @Test
    @DisplayName("reject: mantém papéis e registra o motivo")
    void reject_pendingApplication_keepsRolesAndSavesReason() {
        User user = consumer("user-1");
        SellerApplication application = pending("app-1", "user-1");
        when(applicationRepository.findById("app-1")).thenReturn(Optional.of(application));
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(applicationRepository.save(application)).thenReturn(application);

        SellerApplicationResult result = service().reject("app-1", "admin-1", "Dados insuficientes");

        assertThat(result.status()).isEqualTo("REJECTED");
        assertThat(result.rejectionReason()).isEqualTo("Dados insuficientes");
        assertThat(result.reviewedBy()).isEqualTo("admin-1");
        assertThat(user.getRoles()).containsExactly(User.Role.CONSUMER);
        verify(userRepository, never()).save(any());
        verify(applicationRepository).save(application);
    }

    @Test
    @DisplayName("approve/reject: solicitação já revisada gera conflito")
    void review_alreadyReviewed_throwsConflict() {
        SellerApplication reviewed = pending("app-1", "user-1");
        reviewed.setStatus(SellerApplication.Status.APPROVED);
        when(applicationRepository.findById("app-1")).thenReturn(Optional.of(reviewed));

        assertThatThrownBy(() -> service().approve("app-1", "admin-1"))
                .isInstanceOf(ConflictException.class)
                .hasFieldOrPropertyWithValue("code", "SELLER_APPLICATION_ALREADY_REVIEWED");
        assertThatThrownBy(() -> service().reject("app-1", "admin-1", "Motivo"))
                .isInstanceOf(ConflictException.class)
                .hasFieldOrPropertyWithValue("code", "SELLER_APPLICATION_ALREADY_REVIEWED");
    }

    @Test
    @DisplayName("approve/reject: solicitação inexistente gera 404")
    void review_missingApplication_throwsNotFound() {
        when(applicationRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service().approve("missing", "admin-1"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasFieldOrPropertyWithValue("code", "SELLER_APPLICATION_NOT_FOUND");
        assertThatThrownBy(() -> service().reject("missing", "admin-1", "Motivo"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasFieldOrPropertyWithValue("code", "SELLER_APPLICATION_NOT_FOUND");
    }

    @Test
    @DisplayName("listApplications: status inválido gera INVALID_STATUS")
    void listApplications_invalidStatus_throwsBadRequest() {
        assertThatThrownBy(() -> service().listApplications("INVALID", 0, 20))
                .isInstanceOf(BadRequestException.class)
                .hasFieldOrPropertyWithValue("code", "INVALID_STATUS");
    }

    @Test
    @DisplayName("listApplications: filtra por status e ordena por createdAt desc")
    void listApplications_validStatus_returnsPage() {
        SellerApplication application = pending("app-1", "user-1");
        when(applicationRepository.findByStatus(
                eq(SellerApplication.Status.PENDING),
                eq(new PageQuery(0, 20, "createdAt,desc"))))
                .thenReturn(new PageResult<>(List.of(application), 0, 20, 1, 1));
        when(userRepository.findAllByIds(anyCollection())).thenReturn(List.of(consumer("user-1")));

        PageResult<SellerApplicationResult> page = service().listApplications("pending", 0, 20);

        assertThat(page.content()).hasSize(1);
        assertThat(page.content().get(0).storeName()).isEqualTo("Loja do Izac");
        assertThat(page.totalElements()).isEqualTo(1);
        assertThat(page.currentPage()).isZero();
    }

    @Test
    @DisplayName("findMyApplication: retorna a solicitação mais recente do usuário")
    void findMyApplication_existingApplication_returnsResult() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1")));
        when(applicationRepository.findFirstByUserIdOrderByCreatedAtDesc("user-1"))
                .thenReturn(Optional.of(pending("app-1", "user-1")));

        SellerApplicationResult result = service().findMyApplication("user-1");

        assertThat(result).isNotNull();
        assertThat(result.id()).isEqualTo("app-1");
        assertThat(result.applicantName()).isEqualTo("Izac");
        assertThat(result.storeName()).isEqualTo("Loja do Izac");
        assertThat(result.status()).isEqualTo("PENDING");
    }

    @Test
    @DisplayName("findMyApplication: retorna null quando o usuário nunca solicitou")
    void findMyApplication_noApplication_returnsNull() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1")));
        when(applicationRepository.findFirstByUserIdOrderByCreatedAtDesc("user-1"))
                .thenReturn(Optional.empty());

        assertThat(service().findMyApplication("user-1")).isNull();
    }
}
