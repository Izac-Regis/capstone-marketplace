package com.capstone.marketplace.infrastructure.storage;

import com.capstone.marketplace.application.port.ImageStoragePort;
import io.minio.MinioClient;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(MinioProperties.class)
public class MinioStorageConfig {

    @Bean
    public MinioClient minioClient(MinioProperties properties) {
        return MinioClient.builder()
                .endpoint(properties.getEndpoint())
                .credentials(properties.getAccessKey(), properties.getSecretKey())
                .build();
    }

    @Bean
    public ImageStoragePort imageStoragePort(MinioClient minioClient, MinioProperties properties) {
        return new MinioImageStorageAdapter(minioClient, properties);
    }
}
