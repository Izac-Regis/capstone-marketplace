package com.capstone.marketplace.presentation.dto.jsonapi;

public record ErrorObject(String status, String title, String detail, ErrorSource source) {
}
