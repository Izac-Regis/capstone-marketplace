package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FavoriteServiceTest {

    @Mock
    private FavoriteRepository favoriteRepository;

    @Mock
    private ProductRepository productRepository;

    @Test
    @DisplayName("addFavorite: persiste relacionamento usuário-produto quando produto existe")
    void addFavorite_existingProduct_savesRelation() {
        FavoriteService service = new FavoriteService(
                favoriteRepository, productRepository, Clock.fixed(Instant.parse("2026-01-01T10:00:00Z"), ZoneOffset.UTC));

        Product product = Product.builder().id("prod-1").name("Teclado").price(new BigDecimal("100.00"))
                .status(Product.ProductStatus.ACTIVE).build();
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(favoriteRepository.existsByUserIdAndProductId("user-1", "prod-1")).thenReturn(false);
        when(favoriteRepository.save(any(Favorite.class))).thenAnswer(inv -> {
            Favorite f = inv.getArgument(0);
            f.setId("fav-1");
            return f;
        });

        service.addFavorite("user-1", "prod-1");

        ArgumentCaptor<Favorite> captor = ArgumentCaptor.forClass(Favorite.class);
        verify(favoriteRepository).save(captor.capture());
        Favorite saved = captor.getValue();
        assertThat(saved.getUserId()).isEqualTo("user-1");
        assertThat(saved.getProductId()).isEqualTo("prod-1");
        assertThat(saved.getCreatedAt()).isEqualTo(Instant.parse("2026-01-01T10:00:00Z"));
    }

    @Test
    @DisplayName("addFavorite: idempotente quando já favoritado")
    void addFavorite_alreadyFavorited_doesNotDuplicate() {
        FavoriteService service = new FavoriteService(favoriteRepository, productRepository);
        Product product = Product.builder().id("prod-1").name("Teclado").price(new BigDecimal("100.00"))
                .status(Product.ProductStatus.ACTIVE).build();
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(favoriteRepository.existsByUserIdAndProductId("user-1", "prod-1")).thenReturn(true);

        service.addFavorite("user-1", "prod-1");

        verify(favoriteRepository, never()).save(any());
    }

    @Test
    @DisplayName("addFavorite: produto inexistente lança 404")
    void addFavorite_missingProduct_throwsNotFound() {
        FavoriteService service = new FavoriteService(favoriteRepository, productRepository);
        when(productRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.addFavorite("user-1", "missing"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(favoriteRepository, never()).save(any());
    }

    @Test
    @DisplayName("listFavorites: retorna apenas favoritos do usuário autenticado com dados do produto")
    void listFavorites_returnsOnlyUsersFavorites() {
        FavoriteService service = new FavoriteService(favoriteRepository, productRepository);
        Favorite fav = Favorite.builder().id("fav-1").userId("user-1").productId("prod-1").build();
        PageResult<Favorite> page = new PageResult<>(List.of(fav), 0, 20, 1, 1);
        when(favoriteRepository.findByUserId(eq("user-1"), any(PageQuery.class))).thenReturn(page);
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(
                Product.builder().id("prod-1").name("Teclado").price(new BigDecimal("99.90"))
                        .status(Product.ProductStatus.ACTIVE).build()));

        PageResult<FavoriteItemResult> result = service.listFavorites("user-1", 0, 20);

        verify(favoriteRepository).findByUserId(eq("user-1"), any(PageQuery.class));
        assertThat(result.content()).hasSize(1);
        FavoriteItemResult item = result.content().get(0);
        assertThat(item.productId()).isEqualTo("prod-1");
        assertThat(item.name()).isEqualTo("Teclado");
        assertThat(item.price()).isEqualByComparingTo("99.90");
        assertThat(item.active()).isTrue();
        assertThat(result.totalElements()).isEqualTo(1);
    }

    @Test
    @DisplayName("removeFavorite: remove relacionamento do usuário com o produto")
    void removeFavorite_deletesUserRelation() {
        FavoriteService service = new FavoriteService(favoriteRepository, productRepository);

        service.removeFavorite("user-1", "prod-1");

        verify(favoriteRepository).deleteByUserIdAndProductId("user-1", "prod-1");
    }
}
