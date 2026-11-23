package com.capstone.marketplace.infrastructure.storage;

import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.SetBucketPolicyArgs;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MinioImageStorageAdapterTest {

    @Mock
    private MinioClient minioClient;

    private MinioImageStorageAdapter adapter;

    @BeforeEach
    void setUp() {
        MinioProperties properties = new MinioProperties();
        properties.setEndpoint("http://minio:9000");
        properties.setPublicUrl("http://localhost:9000/");
        properties.setBucket("marketplace-images");
        adapter = new MinioImageStorageAdapter(minioClient, properties);
    }

    @Test
    @DisplayName("upload: cria bucket na primeira chamada quando não existe e retorna URL pública")
    void upload_createsBucketIfMissingAndReturnsPublicUrl() throws Exception {
        when(minioClient.bucketExists(any(BucketExistsArgs.class))).thenReturn(false);

        String url = adapter.upload(
                "products/p1/img.png",
                new ByteArrayInputStream(new byte[]{1, 2, 3}),
                3L,
                "image/png");

        assertThat(url).isEqualTo("http://localhost:9000/marketplace-images/products/p1/img.png");
        verify(minioClient).makeBucket(any(MakeBucketArgs.class));
        verify(minioClient).setBucketPolicy(any(SetBucketPolicyArgs.class));
        verify(minioClient).putObject(any(PutObjectArgs.class));
    }

    @Test
    @DisplayName("upload: não recria bucket quando já existe e reutiliza inicialização")
    void upload_skipsBucketCreationWhenAlreadyExists() throws Exception {
        when(minioClient.bucketExists(any(BucketExistsArgs.class))).thenReturn(true);

        adapter.upload("products/p1/a.jpg", new ByteArrayInputStream(new byte[]{1}), 1L, "image/jpeg");
        adapter.upload("products/p1/b.jpg", new ByteArrayInputStream(new byte[]{1}), 1L, "image/jpeg");

        verify(minioClient, never()).makeBucket(any(MakeBucketArgs.class));
        verify(minioClient).bucketExists(any(BucketExistsArgs.class));
    }

    @Test
    @DisplayName("delete: remove objeto do bucket")
    void delete_removesObjectFromBucket() throws Exception {
        adapter.delete("products/p1/img.png");

        verify(minioClient).removeObject(any(RemoveObjectArgs.class));
    }

    @Test
    @DisplayName("extractObjectKey: extrai chave para URL do storage e retorna null para URL externa")
    void extractObjectKey_handlesInternalAndExternalUrls() {
        assertThat(adapter.extractObjectKey("http://localhost:9000/marketplace-images/products/p1/a.webp"))
                .isEqualTo("products/p1/a.webp");
        assertThat(adapter.extractObjectKey("https://placehold.co/600x400"))
                .isNull();
        assertThat(adapter.extractObjectKey(null))
                .isNull();
    }
}
