package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.SellerApplication;
import com.capstone.marketplace.domain.repository.SellerApplicationRepository;
import com.capstone.marketplace.infrastructure.persistence.document.SellerApplicationDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.SellerApplicationPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.SellerApplicationMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class SellerApplicationRepositoryImpl implements SellerApplicationRepository {

    private final SellerApplicationMongoRepository repository;
    private final SellerApplicationPersistenceMapper mapper;

    @Override
    public Optional<SellerApplication> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public boolean existsByUserIdAndStatus(String userId, SellerApplication.Status status) {
        return repository.existsByUserIdAndStatus(userId, status);
    }

    @Override
    public Optional<SellerApplication> findFirstByUserIdOrderByCreatedAtDesc(String userId) {
        return repository.findFirstByUserIdOrderByCreatedAtDesc(userId).map(mapper::toDomain);
    }

    @Override
    public PageResult<SellerApplication> findByStatus(SellerApplication.Status status, PageQuery pageQuery) {
        PageRequest pageRequest = PaginationSupport.toPageRequest(pageQuery);
        Page<SellerApplicationDocument> page = status == null
                ? repository.findAll(pageRequest)
                : repository.findByStatus(status, pageRequest);
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public SellerApplication save(SellerApplication application) {
        return mapper.toDomain(repository.save(mapper.toDocument(application)));
    }
}

