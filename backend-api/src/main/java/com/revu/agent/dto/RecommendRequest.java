package com.revu.agent.dto;

import jakarta.validation.constraints.NotBlank;

public record RecommendRequest(
    @NotBlank(message = "query는 필수입니다.")
    String query
) {}
