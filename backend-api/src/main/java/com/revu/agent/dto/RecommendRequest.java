package com.revu.agent.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record RecommendRequest(
    @Schema(description = "사용자 검색 질의", example = "가성비 4L 초음파 가습기")
    @NotBlank(message = "query는 필수입니다.")
    String query,

    @Schema(description = "최대 예산(원)", example = "100000")
    Integer maxBudget,

    @Schema(description = "선호 타입", example = "초음파식")
    String preferredType,

    @Schema(description = "제외할 단점/리스크 태그 목록", example = "[\"전기세 주의\"]")
    List<String> excludeRiskTags
) {}
