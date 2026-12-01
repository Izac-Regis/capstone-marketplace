package com.capstone.marketplace;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.service.ImageUploadSupport;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.storage.MinioImageStorageAdapter;
import com.capstone.marketplace.infrastructure.storage.MinioProperties;
import com.capstone.marketplace.presentation.dto.user.LoginResponse;
import io.minio.BucketExistsArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import org.junit.jupiter.api.Test;
import org.mockito.MockedStatic;
import org.mockito.Mockito;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BackendGapCoverageTest {

    @Test
    void marketplaceApplicationMain_invokesSpringApplicationRun() {
        new MarketplaceApplication();
        try (MockedStatic<SpringApplication> mocked = Mockito.mockStatic(SpringApplication.class)) {
            mocked.when(() -> SpringApplication.run(MarketplaceApplication.class, new String[]{"--test"}))
                    .thenReturn(mock(ConfigurableApplicationContext.class));
            MarketplaceApplication.main(new String[]{"--test"});
            mocked.verify(() -> SpringApplication.run(MarketplaceApplication.class, new String[]{"--test"}));
        }
    }

    @Test
    void badRequestExceptionAndLoginResponse_coverConstructors() {
        BadRequestException withNull = new BadRequestException("CODE", "msg", null);
        assertTrue(withNull.getDetails().isEmpty());
        BadRequestException withList = new BadRequestException("CODE", "msg", List.of("err"));
        assertEquals(1, withList.getDetails().size());

        LoginResponse lr = new LoginResponse("tok", Instant.now(), null);
        assertEquals("Bearer", lr.tipoToken());
    }

    @Test
    void imageUploadSupport_coversAllValidationBranches() {
        assertThrows(BadRequestException.class, () -> ImageUploadSupport.validate(null));
        assertThrows(BadRequestException.class,
                () -> ImageUploadSupport.validate(new ImageUploadCommand("a.png", "image/png", 0L, new ByteArrayInputStream(new byte[0]))));
        assertThrows(BadRequestException.class,
                () -> ImageUploadSupport.validate(new ImageUploadCommand("a.png", "image/png", 10L, null)));
        assertThrows(BadRequestException.class,
                () -> ImageUploadSupport.validate(new ImageUploadCommand("a.png", "image/png", ImageUploadSupport.MAX_IMAGE_SIZE_BYTES + 1, new ByteArrayInputStream(new byte[1]))));
        assertThrows(BadRequestException.class,
                () -> ImageUploadSupport.validate(new ImageUploadCommand("a.png", null, 10L, new ByteArrayInputStream(new byte[1]))));
        assertThrows(BadRequestException.class,
                () -> ImageUploadSupport.validate(new ImageUploadCommand("a.txt", "text/plain", 10L, new ByteArrayInputStream(new byte[1]))));
        assertEquals("png", ImageUploadSupport.validate(
                new ImageUploadCommand("a.png", " IMAGE/PNG ", 10L, new ByteArrayInputStream(new byte[1]))));
    }

    @Test
    void userPrincipal_coversNullRolesAndSuspendedAndDisabled() {
        User nullRoles = User.builder().id("u1").email("a@b.com").passwordHash("h")
                .roles(null).status(User.UserStatus.SUSPENDED).build();
        UserPrincipal p1 = new UserPrincipal(nullRoles);
        assertTrue(p1.getAuthorities().isEmpty());
        assertFalse(p1.hasRole(User.Role.CONSUMER));
        assertFalse(p1.isAccountNonLocked());
        assertTrue(p1.isEnabled());
        assertTrue(p1.isAccountNonExpired());
        assertTrue(p1.isCredentialsNonExpired());
        assertEquals("h", p1.getPassword());
        assertEquals("a@b.com", p1.getUsername());
        assertNotNull(p1.getUser());

        User inactive = User.builder().id("u2").email("b@b.com").passwordHash("h")
                .roles(List.of()).status(User.UserStatus.INACTIVE).build();
        assertFalse(new UserPrincipal(inactive).isEnabled());
    }

    @Test
    void minioAdapter_coversErrorAndBlankBranches() throws Exception {
        MinioClient client = mock(MinioClient.class);
        MinioProperties props = new MinioProperties();
        props.setPublicUrl(null);
        props.setBucket("bkt");
        MinioImageStorageAdapter adapter = new MinioImageStorageAdapter(client, props);

        adapter.delete(null);
        adapter.delete("   ");
        doThrow(new RuntimeException("rm fail")).when(client).removeObject(any(RemoveObjectArgs.class));
        adapter.delete("obj-key");

        assertNull(adapter.extractObjectKey("/bkt/"));

        when(client.bucketExists(any(BucketExistsArgs.class))).thenThrow(new RuntimeException("bucket fail"));
        assertThrows(IllegalStateException.class,
                () -> adapter.upload("k", new ByteArrayInputStream(new byte[]{1}), 1L, "image/png"));

        MinioProperties props2 = new MinioProperties();
        props2.setPublicUrl("http://localhost:9000");
        props2.setBucket("bkt");
        MinioImageStorageAdapter adapter2 = new MinioImageStorageAdapter(client, props2);
        MinioClient client2 = mock(MinioClient.class);
        MinioImageStorageAdapter adapter3 = new MinioImageStorageAdapter(client2, props2);
        when(client2.bucketExists(any(BucketExistsArgs.class))).thenReturn(true);
        when(client2.putObject(any(PutObjectArgs.class))).thenThrow(new RuntimeException("put fail"));
        assertThrows(IllegalStateException.class,
                () -> adapter3.upload("k", new ByteArrayInputStream(new byte[]{1}), 1L, "image/png"));
        assertNotNull(adapter2);
    }
}
