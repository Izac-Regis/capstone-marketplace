package com.capstone.marketplace.infrastructure.storage;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.storage.minio")
public class MinioProperties {

    private String endpoint = "http://localhost:9000";
    private String publicUrl = "http://localhost:9000";
    private String accessKey = "minioadmin";
    private String secretKey = "minioadmin123";
    private String bucket = "marketplace-images";
}
