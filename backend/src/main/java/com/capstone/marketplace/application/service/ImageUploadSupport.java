package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.domain.exception.BadRequestException;

import java.util.Locale;
import java.util.Map;

public final class ImageUploadSupport {

    public static final long MAX_IMAGE_SIZE_BYTES = 5L * 1024 * 1024;

    private static final Map<String, String> ALLOWED_IMAGE_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private ImageUploadSupport() {
    }

    public static String validate(ImageUploadCommand file) {
        if (file == null || file.size() <= 0 || file.content() == null) {
            throw new BadRequestException("EMPTY_IMAGE_FILE", "Arquivo de imagem vazio ou inválido.");
        }
        if (file.size() > MAX_IMAGE_SIZE_BYTES) {
            throw new BadRequestException("IMAGE_TOO_LARGE", "Cada imagem deve ter no máximo 5 MB.");
        }
        String normalizedType = file.contentType() == null
                ? ""
                : file.contentType().toLowerCase(Locale.ROOT).trim();
        String extension = ALLOWED_IMAGE_TYPES.get(normalizedType);
        if (extension == null) {
            throw new BadRequestException(
                    "INVALID_IMAGE_TYPE",
                    "Formato de imagem não suportado. Use JPEG, PNG ou WebP.");
        }
        return extension;
    }
}
