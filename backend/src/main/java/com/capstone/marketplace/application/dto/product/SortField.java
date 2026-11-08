package com.capstone.marketplace.application.dto.product;

public enum SortField {
    NAME("name"),
    PRICE("price"),
    CREATED_AT("createdAt");

    private final String mongoField;

    SortField(String mongoField) {
        this.mongoField = mongoField;
    }

    public String getMongoField() {
        return mongoField;
    }
}
