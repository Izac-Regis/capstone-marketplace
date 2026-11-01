package com.capstone.marketplace.infrastructure.id;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class UuidIdGeneratorTest {

    private final UuidIdGenerator idGenerator = new UuidIdGenerator();

    @Test
    void generatesValidAndUniqueIdentifiers() {
        String first = idGenerator.generate();
        String second = idGenerator.generate();

        assertThat(UUID.fromString(first).toString()).isEqualTo(first);
        assertThat(UUID.fromString(second).toString()).isEqualTo(second);
        assertThat(first).isNotEqualTo(second);
    }
}
