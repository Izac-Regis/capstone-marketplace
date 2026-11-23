package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.presentation.dto.cart.CartResponse;
import com.capstone.marketplace.presentation.mapper.CartWebMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;

import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartControllerUpdateQuantityTest {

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
    @DisplayName("PATCH /v1/cart/items/{productId}: define quantidade com o usuário autenticado")
    void updateItemQuantityDelegatesToUseCase() {
        CartItemQuantityRequest request = new CartItemQuantityRequest(4);
        UpdateCartItemQuantityCommand command = new UpdateCartItemQuantityCommand(4);
        CartResult result = new CartResult("cart-1", "buyer-1", List.of(), BigDecimal.ZERO);
        CartResponse response = new CartResponse("cart-1", "buyer-1", List.of(), BigDecimal.ZERO);
        when(mapper.toCommand(request)).thenReturn(command);
        when(cartUseCase.updateItemQuantity("buyer-1", "prod-1", command)).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        ResponseEntity<CartResponse> actual = controller.updateItemQuantity(
                principal("buyer-1"), "prod-1", request);

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actual.getBody()).isSameAs(response);
        verify(cartUseCase).updateItemQuantity("buyer-1", "prod-1", command);
    }

    @Test
    @DisplayName("PATCH /v1/cart/items/{productId}: rota mapeada com productId no caminho")
    void updateItemQuantityEndpointIsMappedAsPatch() throws NoSuchMethodException {
        Method method = CartController.class.getMethod("updateItemQuantity",
                UserPrincipal.class, String.class, CartItemQuantityRequest.class);

        assertThat(method.getAnnotation(PatchMapping.class).value())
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
