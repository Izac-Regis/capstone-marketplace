package com.capstone.marketplace.presentation.dto.jsonapi;

import java.util.List;

public record JsonApiErrorResponse(List<ErrorObject> errors) {
}
