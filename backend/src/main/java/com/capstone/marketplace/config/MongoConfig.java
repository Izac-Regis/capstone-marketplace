package com.capstone.marketplace.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.data.mongodb.MongoTransactionManager;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

/**
 * Configuração do MongoDB para suporte a transações multi-document (ACID).
 *
 * <p>Requer que o MongoDB esteja rodando como Replica Set (rs0),
 * conforme configurado no Docker Compose.</p>
 */
@Configuration
@EnableMongoAuditing
@EnableMongoRepositories(basePackages = "com.capstone.marketplace.infrastructure.persistence.repository")
public class MongoConfig {

    /**
     * Habilita o uso de {@code @Transactional} com MongoDB.
     * Necessário para o fluxo atômico do checkout (tudo ou nada).
     */
    @Bean
    MongoTransactionManager transactionManager(MongoDatabaseFactory dbFactory) {
        return new MongoTransactionManager(dbFactory);
    }
}
