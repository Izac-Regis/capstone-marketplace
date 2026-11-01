package com.capstone.marketplace.infrastructure.security;

import com.capstone.marketplace.domain.model.User;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtAuthenticationFilterTest {

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private CustomUserDetailsService customUserDetailsService;

    @Mock
    private FilterChain filterChain;

    private JwtAuthenticationFilter filter;
    private MockHttpServletRequest request;
    private MockHttpServletResponse response;

    @BeforeEach
    void setUp() {
        filter = new JwtAuthenticationFilter(tokenProvider, customUserDetailsService);
        request = new MockHttpServletRequest();
        response = new MockHttpServletResponse();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void authenticatesRequestWithValidBearerToken() throws Exception {
        UserPrincipal principal = new UserPrincipal(activeUser());

        when(tokenProvider.validateToken("valid-token")).thenReturn(true);
        when(tokenProvider.getUserIdFromToken("valid-token")).thenReturn("id-1");
        when(customUserDetailsService.loadUserById("id-1")).thenReturn(principal);
        request.addHeader("Authorization", "Bearer valid-token");

        filter.doFilter(request, response, filterChain);

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        assertThat(authentication).isNotNull();
        assertThat(authentication.getPrincipal()).isEqualTo(principal);
        assertThat(authentication.getAuthorities())
                .extracting(Object::toString)
                .containsExactly("ROLE_CONSUMER");
        assertThat(authentication.getDetails()).isNotNull();
        verify(filterChain).doFilter(request, response);
    }

    @Test
    void leavesRequestUnauthenticatedWhenHeaderIsMissing() throws Exception {
        filter.doFilter(request, response, filterChain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verifyNoInteractions(tokenProvider, customUserDetailsService);
        verify(filterChain).doFilter(request, response);
    }

    @Test
    void leavesRequestUnauthenticatedWhenTokenIsInvalid() throws Exception {
        when(tokenProvider.validateToken("invalid-token")).thenReturn(false);
        request.addHeader("Authorization", "Bearer invalid-token");

        filter.doFilter(request, response, filterChain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verify(customUserDetailsService, never()).loadUserById("id-1");
        verify(filterChain).doFilter(request, response);
    }

    @Test
    void ignoresNonBearerAuthorizationHeader() throws Exception {
        request.addHeader("Authorization", "Basic abc");

        filter.doFilter(request, response, filterChain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verifyNoInteractions(tokenProvider, customUserDetailsService);
        verify(filterChain).doFilter(request, response);
    }

    @Test
    void continuesChainWhenUserLookupFails() throws Exception {
        when(tokenProvider.validateToken("valid-token")).thenReturn(true);
        when(tokenProvider.getUserIdFromToken("valid-token")).thenReturn("missing-id");
        when(customUserDetailsService.loadUserById("missing-id"))
                .thenThrow(new UsernameNotFoundException("missing"));
        request.addHeader("Authorization", "Bearer valid-token");

        filter.doFilter(request, response, filterChain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verify(tokenProvider, never()).generateToken(anyString(), anyString(), org.mockito.ArgumentMatchers.anyList());
        verify(filterChain).doFilter(request, response);
    }

    private User activeUser() {
        return User.builder()
                .id("id-1")
                .name("Gabriel")
                .email("user@example.com")
                .passwordHash("hashed-password")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
    }
}
