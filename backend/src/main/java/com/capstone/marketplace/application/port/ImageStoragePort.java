package com.capstone.marketplace.application.port;

import java.io.InputStream;

/**
 * Porta de saída para armazenamento de imagens em object storage.
 */
public interface ImageStoragePort {

    /**
     * Envia uma imagem para o storage e retorna sua URL pública de acesso.
     */
    String upload(String objectKey, InputStream content, long size, String contentType);

    /**
     * Remove um objeto do storage pela sua chave.
     */
    void delete(String objectKey);

    /**
     * Extrai a chave do objeto a partir de uma URL pública gerada por este storage.
     * Retorna {@code null} caso a URL não pertença a este storage.
     */
    String extractObjectKey(String imageUrl);
}
