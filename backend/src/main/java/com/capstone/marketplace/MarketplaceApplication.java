package com.capstone.marketplace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

/**
 * Ponto de entrada da aplicação Capstone Marketplace API.
 *
 * <p>Plataforma e-commerce multi-vendedor com Spring Boot + MongoDB.</p>
 */
@SpringBootApplication
@EnableMongoAuditing
@EnableMongoRepositories
public class MarketplaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(MarketplaceApplication.class, args);
    }
}
