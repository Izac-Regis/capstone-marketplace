package com.capstone.marketplace.presentation.dto.jsonapi;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record PageLinks(String self, String first, String prev, String next, String last) {
}
