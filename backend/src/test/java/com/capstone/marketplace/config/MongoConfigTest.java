package com.capstone.marketplace.config;

import org.bson.types.Decimal128;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.MongoDatabaseFactory;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;

class MongoConfigTest {

    @Test
    void mongoConfigBeansAndConvertersWork() {
        MongoConfig config = new MongoConfig();
        MongoDatabaseFactory factory = mock(MongoDatabaseFactory.class);

        assertNotNull(config.transactionManager(factory));
        assertNotNull(config.mongoCustomConversions());

        BigDecimal value = new BigDecimal("123.45");
        Decimal128 decimal128 = MongoConfig.BigDecimalToDecimal128Converter.INSTANCE.convert(value);
        assertEquals(new Decimal128(value), decimal128);
        assertEquals(value, MongoConfig.Decimal128ToBigDecimalConverter.INSTANCE.convert(decimal128));
    }
}
