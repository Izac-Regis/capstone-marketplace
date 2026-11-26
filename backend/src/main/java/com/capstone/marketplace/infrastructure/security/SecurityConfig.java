package com.capstone.marketplace.infrastructure.security;

import com.capstone.marketplace.presentation.dto.common.ErrorResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.Instant;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final ObjectMapper objectMapper;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            ErrorResponse errorResponse = new ErrorResponse(
                                    "UNAUTHORIZED",
                                    "Token ausente, expirado ou inválido.",
                                    null,
                                    Instant.now(),
                                    request.getRequestURI()
                            );
                            response.getOutputStream().println(objectMapper.writeValueAsString(errorResponse));
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            ForbiddenReason reason = ForbiddenReason.resolve(request);
                            ErrorResponse errorResponse = new ErrorResponse(
                                    reason.code(),
                                    reason.message(),
                                    null,
                                    Instant.now(),
                                    request.getRequestURI()
                            );
                            response.getOutputStream().println(objectMapper.writeValueAsString(errorResponse));
                        })
                )
                // Middleware de autorização (nível de rota). Regras avaliadas em ordem: a primeira que casar vence.
                // As mesmas restrições são repetidas com @PreAuthorize nos controllers (defesa em profundidade);
                // a titularidade do produto é verificada na camada de aplicação (ProductService).
                .authorizeHttpRequests(auth -> auth
                        // Pré-flight CORS
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Endpoints públicos: cadastro, login, pesquisa/visualização de produtos e categorias
                        .requestMatchers(HttpMethod.POST, "/v1/users").permitAll()
                        .requestMatchers(HttpMethod.POST, "/v1/auth/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/v1/products", "/v1/products/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/v1/categories", "/v1/categories/**").permitAll()
                        // Swagger & Docs
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/api-docs/**").permitAll()
                        // Actuator: apenas health/info públicos
                        .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                        // Administração: somente ADMIN
                        .requestMatchers("/v1/admin/**").hasRole("ADMIN")
                        // Gestão de produtos: somente SELLER (titularidade verificada no service)
                        .requestMatchers(HttpMethod.POST, "/v1/products").hasRole("SELLER")
                        .requestMatchers(HttpMethod.PUT, "/v1/products/*").hasRole("SELLER")
                        .requestMatchers(HttpMethod.PATCH, "/v1/products/*").hasRole("SELLER")
                        .requestMatchers(HttpMethod.POST, "/v1/products/*/images").hasRole("SELLER")
                        .requestMatchers(HttpMethod.DELETE, "/v1/products/*/images").hasRole("SELLER")
                        .requestMatchers(HttpMethod.GET, "/v1/orders/seller", "/v1/orders/seller/**").hasRole("SELLER")
                        // Compras, carrinho, avaliações, comentários, favoritos, perfil: qualquer usuário autenticado
                        .requestMatchers("/v1/orders/**", "/v1/cart/**", "/v1/reviews/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/v1/products/*/reviews").authenticated()
                        // Negação por padrão: tudo o que não foi liberado exige autenticação
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
