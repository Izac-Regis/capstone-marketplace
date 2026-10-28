package com.capstone.marketplace.infrastructure.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuração do Swagger/OpenAPI para documentação da API.
 *
 * <p>Acessível em: {@code /api/swagger-ui.html}</p>
 */
@Configuration
public class SwaggerConfig {

    @Bean
    OpenAPI customOpenAPI() {
        final String securitySchemeName = "Bearer JWT";

        return new OpenAPI()
                .info(new Info()
                        .title("Capstone Marketplace API")
                        .version("1.0.0")
                        .description("""
                                API da plataforma e-commerce multi-vendedor Capstone.
                                
                                **Funcionalidades:**
                                - Gestão de usuários (compradores e vendedores)
                                - Catálogo de produtos com busca e filtros
                                - Carrinho de compras multi-vendedor
                                - Checkout com transações atômicas (ACID)
                                - Pagamento simulado (gateway mockado)
                                - Avaliações e votos de relevância
                                - Favoritos
                                """)
                        .contact(new Contact()
                                .name("Grupo 02 – Capstone")
                                .url("https://gitlab.com/jala-university1/cohort-5/PT.CSSD-245.GA.T2.26.M2/SA/grupo-02/capstone")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Insira o token JWT obtido no endpoint de login")));
    }
}
