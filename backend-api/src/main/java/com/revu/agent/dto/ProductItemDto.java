package com.revu.agent.dto;

import java.time.Instant;
import java.util.List;

public record ProductItemDto(
    String modelId,
    String name,
    String category,
    String type,
    String brand,
    String thumbnailUrl,
    Integer price,
    Integer estimatedYearlyTcoExtra,
    List<String> pros,
    List<String> cons,
    List<String> riskTags,
    List<ShopLinkDto> shopLinks,
    Instant priceCheckedAt
) {
    public record ShopLinkDto(String label, String url) {}
}
