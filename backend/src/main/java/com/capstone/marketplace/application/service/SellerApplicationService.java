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

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

public class SellerApplicationService {

    private static final int STORE_NAME_MIN_LENGTH = 2;
    private static final int STORE_NAME_MAX_LENGTH = 120;

    private final SellerApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public SellerApplicationService(SellerApplicationRepository applicationRepository, UserRepository userRepository) {
        this(applicationRepository, userRepository, Clock.systemUTC());
    }

    public SellerApplicationService(SellerApplicationRepository applicationRepository,
                                    UserRepository userRepository,
                                    Clock clock) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    /**
     * Usuário autenticado solicita o papel de vendedor.
     */
    public SellerApplicationResult apply(String userId, CreateSellerApplicationCommand command) {
        User user = findUser(userId);

        if (user.hasRole(User.Role.SELLER)) {
            throw new ConflictException("ALREADY_SELLER", "O usuário já possui o papel de vendedor.");
        }
        if (applicationRepository.existsByUserIdAndStatus(userId, SellerApplication.Status.PENDING)) {
            throw new ConflictException(
                    "SELLER_APPLICATION_PENDING",
                    "Já existe uma solicitação de vendedor pendente para este usuário.");
        }

        Instant now = Instant.now(clock);
        SellerApplication application = SellerApplication.builder()
                .userId(userId)
                .storeName(validateStoreName(command.storeName()))
                .description(command.description())
                .status(SellerApplication.Status.PENDING)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResult(applicationRepository.save(application), user.getName());
    }

    public SellerApplicationResult findMyApplication(String userId) {
        User user = findUser(userId);
        return applicationRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .map(application -> toResult(application, user.getName()))
                .orElse(null);
    }

    /**
     * Lista as solicitações (uso exclusivo do administrador).
     */
    public PageResult<SellerApplicationResult> listApplications(String status, int page, int size) {
        SellerApplication.Status statusFilter = parseStatus(status);
        PageResult<SellerApplication> result = applicationRepository.findByStatus(
                statusFilter, new PageQuery(Math.max(page, 0), clampSize(size), "createdAt,desc"));

        Set<String> userIds = result.content().stream()
                .map(SellerApplication::getUserId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<String, String> names = userRepository.findAllByIds(userIds).stream()
                .collect(Collectors.toMap(User::getId, User::getName));

        List<SellerApplicationResult> content = result.content().stream()
                .map(app -> toResult(app, names.getOrDefault(app.getUserId(), "")))
                .toList();

        return new PageResult<>(content, result.currentPage(), result.pageSize(),
                result.totalPages(), result.totalElements());
    }

    /**
     * Aprova a solicitação e concede o papel SELLER ao usuário (uso exclusivo do administrador).
     */
    public SellerApplicationResult approve(String applicationId, String adminId) {
        SellerApplication application = findPending(applicationId);
        User user = findUser(application.getUserId());

        Instant now = Instant.now(clock);
        List<User.Role> roles = new ArrayList<>(user.getRoles() == null ? List.of() : user.getRoles());
        if (!roles.contains(User.Role.SELLER)) {
            roles.add(User.Role.SELLER);
        }
        user.setRoles(roles);
        user.setUpdatedAt(now);
        userRepository.save(user);

        application.setStatus(SellerApplication.Status.APPROVED);
        application.setReviewedBy(adminId);
        application.setReviewedAt(now);
        application.setUpdatedAt(now);

        return toResult(applicationRepository.save(application), user.getName());
    }

    /**
     * Rejeita a solicitação (uso exclusivo do administrador).
     */
    public SellerApplicationResult reject(String applicationId, String adminId, String reason) {
        SellerApplication application = findPending(applicationId);
        User user = findUser(application.getUserId());

        Instant now = Instant.now(clock);
        application.setStatus(SellerApplication.Status.REJECTED);
        application.setRejectionReason(reason);
        application.setReviewedBy(adminId);
        application.setReviewedAt(now);
        application.setUpdatedAt(now);

        return toResult(applicationRepository.save(application), user.getName());
    }

    private SellerApplication findPending(String applicationId) {
        SellerApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SELLER_APPLICATION_NOT_FOUND", "Solicitação de vendedor não encontrada."));

        if (application.getStatus() != SellerApplication.Status.PENDING) {
            throw new ConflictException(
                    "SELLER_APPLICATION_ALREADY_REVIEWED",
                    "A solicitação de vendedor já foi analisada.");
        }
        return application;
    }

    private User findUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));
    }

    private static String validateStoreName(String storeName) {
        if (storeName == null || storeName.isBlank()) {
            throw new BadRequestException("INVALID_STORE_NAME", "O nome da loja é obrigatório.");
        }
        String normalized = storeName.trim();
        if (normalized.length() < STORE_NAME_MIN_LENGTH || normalized.length() > STORE_NAME_MAX_LENGTH) {
            throw new BadRequestException(
                    "INVALID_STORE_NAME",
                    "O nome da loja deve ter entre " + STORE_NAME_MIN_LENGTH + " e "
                            + STORE_NAME_MAX_LENGTH + " caracteres.");
        }
        return normalized;
    }

    private static SellerApplication.Status parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return SellerApplication.Status.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException(
                    "INVALID_STATUS",
                    "Status inválido. Valores aceitos: PENDING, APPROVED, REJECTED.");
        }
    }

    private static int clampSize(int size) {
        if (size < 1) {
            return 20;
        }
        return Math.min(size, 100);
    }

    private static SellerApplicationResult toResult(SellerApplication app, String applicantName) {
        return new SellerApplicationResult(
                app.getId(),
                app.getUserId(),
                applicantName,
                app.getStoreName(),
                app.getDescription(),
                app.getStatus() == null ? null : app.getStatus().name(),
                app.getRejectionReason(),
                app.getReviewedBy(),
                app.getReviewedAt(),
                app.getCreatedAt());
    }
}

