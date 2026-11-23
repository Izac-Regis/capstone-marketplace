package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.mapper.CartWebMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;

import java.lang.reflect.Method;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class CartControllerRemoveItemTest {

    @Mock
    private CartUseCase cartUseCase;
    @Mock
    private CartWebMapper mapper;

    private CartController controller;

    @BeforeEach
    void setUp() {
        controller = new CartController(cartUseCase, mapper);
    }

    @Test
    @DisplayName("DELETE /v1/cart/items/{productId}: retorna 204 e delega a remoção")
    void removeItemReturnsNoContentAndDelegates() {
        ResponseEntity<Void> actual = controller.removeItem(principal("buyer-1"), "prod-1");

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(actual.getBody()).isNull();
        verify(cartUseCase).removeItem("buyer-1", "prod-1");
    }

    @Test
    @DisplayName("DELETE /v1/cart/items/{productId}: rota mapeada com productId no caminho")
    void removeItemEndpointIsMappedAsDelete() throws NoSuchMethodException {
        Method method = CartController.class.getMethod(
                "removeItem", UserPrincipal.class, String.class);

        assertThat(method.getAnnotation(DeleteMapping.class).value())
                .containsExactly("/items/{productId}");
    }

    private UserPrincipal principal(String id) {
        User user = User.builder()
                .id(id)
                .email("buyer@test.com")
                .status(User.UserStatus.ACTIVE)
                .roles(List.of(User.Role.CONSUMER))
                .build();
        return new UserPrincipal(user);
    }
}
