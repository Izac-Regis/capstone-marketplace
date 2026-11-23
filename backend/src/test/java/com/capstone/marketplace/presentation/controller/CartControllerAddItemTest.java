package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.cart.CartItemRequest;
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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartControllerAddItemTest {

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
    @DisplayName("POST /v1/cart/items: delega a adição com o id do usuário autenticado")
    void addItemDelegatesToUseCaseWithAuthenticatedUser() {
        CartItemRequest request = new CartItemRequest("prod-1", 2);
        AddCartItemCommand command = new AddCartItemCommand("prod-1", 2);
        CartResult result = new CartResult("cart-1", "buyer-1", List.of(), BigDecimal.ZERO);
        CartResponse response = new CartResponse("cart-1", "buyer-1", List.of(), BigDecimal.ZERO);
        when(mapper.toCommand(request)).thenReturn(command);
        when(cartUseCase.addItem("buyer-1", command)).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        ResponseEntity<CartResponse> actual = controller.addItem(principal("buyer-1"), request);

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actual.getBody()).isSameAs(response);
        verify(cartUseCase).addItem("buyer-1", command);
    }

    @Test
    @DisplayName("POST /v1/cart/items: rota mapeada para /v1/cart/items")
    void addItemEndpointIsMappedAsPostOnItems() throws NoSuchMethodException {
        Method method = CartController.class.getMethod(
                "addItem", UserPrincipal.class, CartItemRequest.class);

        assertThat(CartController.class.getAnnotation(RequestMapping.class).value())
                .containsExactly("/v1/cart");
        assertThat(method.getAnnotation(PostMapping.class).value())
                .containsExactly("/items");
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
