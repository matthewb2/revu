package com.revu.agent.dto;

import java.time.Instant;
import java.util.List;

public record RecommendResponse(
    String query,
    Instant analyzedAt,
    boolean fromCache,
    List<ProductItemDto> items
) {}
