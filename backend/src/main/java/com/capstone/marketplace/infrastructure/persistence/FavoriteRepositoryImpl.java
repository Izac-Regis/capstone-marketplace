package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.infrastructure.persistence.document.FavoriteDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.FavoritePersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.FavoriteMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class FavoriteRepositoryImpl implements FavoriteRepository {

    private final FavoriteMongoRepository repository;
    private final FavoritePersistenceMapper mapper;

    @Override
    public PageResult<Favorite> findByUserId(String userId, PageQuery pageQuery) {
        Page<FavoriteDocument> page = repository.findByUserId(userId, PaginationSupport.toPageRequest(pageQuery));
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public Optional<Favorite> findByUserIdAndProductId(String userId, String productId) {
        return repository.findByUserIdAndProductId(userId, productId).map(mapper::toDomain);
    }

    @Override
    public boolean existsByUserIdAndProductId(String userId, String productId) {
        return repository.existsByUserIdAndProductId(userId, productId);
    }

    @Override
    public Favorite save(Favorite favorite) {
        return mapper.toDomain(repository.save(mapper.toDocument(favorite)));
    }

    @Override
    public void deleteByUserIdAndProductId(String userId, String productId) {
        repository.deleteByUserIdAndProductId(userId, productId);
    }
}
