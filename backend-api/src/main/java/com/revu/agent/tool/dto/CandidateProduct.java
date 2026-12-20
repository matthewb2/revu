package com.revu.agent.tool.dto;

import java.util.List;

public record CandidateProduct(
    String modelId,
    String name,
    String category,
    String type,
    String brand,
    Integer price,
    Integer estimatedYearlyTcoExtra,
    List<String> pros,
    List<String> cons,
    List<String> riskTags
) {}
