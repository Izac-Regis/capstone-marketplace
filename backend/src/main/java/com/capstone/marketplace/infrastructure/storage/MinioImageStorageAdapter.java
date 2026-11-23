package com.capstone.marketplace.infrastructure.storage;

import com.capstone.marketplace.application.port.ImageStoragePort;
import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.SetBucketPolicyArgs;
import lombok.extern.slf4j.Slf4j;

import java.io.InputStream;

/**
 * Adapter de {@link ImageStoragePort} usando MinIO (S3-compatível).
 * A verificação/criação do bucket ocorre de forma lazy no primeiro upload para
 * não exigir conexão ativa com o MinIO durante a inicialização do contexto (ex.: testes).
 */
@Slf4j
public class MinioImageStorageAdapter implements ImageStoragePort {

    private final MinioClient minioClient;
    private final String bucket;
    private final String publicBaseUrl;
    private volatile boolean bucketInitialized = false;

    public MinioImageStorageAdapter(MinioClient minioClient, MinioProperties properties) {
        this.minioClient = minioClient;
        this.bucket = properties.getBucket();
        this.publicBaseUrl = stripTrailingSlash(properties.getPublicUrl()) + "/" + this.bucket;
    }

    @Override
    public String upload(String objectKey, InputStream content, long size, String contentType) {
        ensureBucketExists();
        try {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectKey)
                            .stream(content, size, -1)
                            .contentType(contentType)
                            .build()
            );
            return publicBaseUrl + "/" + objectKey;
        } catch (Exception ex) {
            log.error("Erro ao enviar imagem '{}' para o MinIO", objectKey, ex);
            throw new IllegalStateException("Falha ao armazenar imagem no storage.", ex);
        }
    }

    @Override
    public void delete(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectKey)
                            .build()
            );
        } catch (Exception ex) {
            log.warn("Erro ao remover imagem '{}' do MinIO", objectKey, ex);
        }
    }

    @Override
    public String extractObjectKey(String imageUrl) {
        if (imageUrl == null) {
            return null;
        }
        String prefix = publicBaseUrl + "/";
        if (imageUrl.startsWith(prefix) && imageUrl.length() > prefix.length()) {
            return imageUrl.substring(prefix.length());
        }
        return null;
    }

    private void ensureBucketExists() {
        if (bucketInitialized) {
            return;
        }
        synchronized (this) {
            if (bucketInitialized) {
                return;
            }
            try {
                boolean exists = minioClient.bucketExists(
                        BucketExistsArgs.builder().bucket(bucket).build()
                );
                if (!exists) {
                    minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
                    String publicReadPolicy = """
                            {
                              "Version": "2012-10-17",
                              "Statement": [
                                {
                                  "Effect": "Allow",
                                  "Principal": {"AWS": ["*"]},
                                  "Action": ["s3:GetObject"],
                                  "Resource": ["arn:aws:s3:::%s/*"]
                                }
                              ]
                            }
                            """.formatted(bucket);
                    minioClient.setBucketPolicy(
                            SetBucketPolicyArgs.builder()
                                    .bucket(bucket)
                                    .config(publicReadPolicy)
                                    .build()
                    );
                    log.info("Bucket '{}' criado no MinIO com política de leitura pública.", bucket);
                }
                bucketInitialized = true;
            } catch (Exception ex) {
                log.error("Erro ao verificar/criar bucket '{}' no MinIO", bucket, ex);
                throw new IllegalStateException("Falha ao inicializar bucket no storage.", ex);
            }
        }
    }

    private static String stripTrailingSlash(String url) {
        if (url == null) {
            return "";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
