package com.capstone.marketplace.application.dto.product;

import java.io.InputStream;

public record ImageUploadCommand(
        String originalFilename,
        String contentType,
        long size,
        InputStream content
) {
}
