package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.seller.CreateSellerApplicationCommand;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.application.service.SellerApplicationService;

public class SellerApplicationUseCase {

    private final SellerApplicationService service;

    public SellerApplicationUseCase(SellerApplicationService service) {
        this.service = service;
    }

    public SellerApplicationResult apply(String userId, CreateSellerApplicationCommand command) {
        return service.apply(userId, command);
    }

    public SellerApplicationResult findMyApplication(String userId) {
        return service.findMyApplication(userId);
    }

    public PageResult<SellerApplicationResult> listApplications(String status, int page, int size) {
        return service.listApplications(status, page, size);
    }

    public SellerApplicationResult approve(String applicationId, String adminId) {
        return service.approve(applicationId, adminId);
    }

    public SellerApplicationResult reject(String applicationId, String adminId, String reason) {
        return service.reject(applicationId, adminId, reason);
    }
}

