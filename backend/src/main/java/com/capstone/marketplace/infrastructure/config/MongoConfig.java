package com.capstone.marketplace.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.data.mongodb.MongoTransactionManager;

/**
 * Configuração do MongoDB para suporte a transações multi-document (ACID).
 *
 * <p>Requer que o MongoDB esteja rodando como Replica Set (rs0),
 * conforme configurado no Docker Compose.</p>
 */
@Configuration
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
