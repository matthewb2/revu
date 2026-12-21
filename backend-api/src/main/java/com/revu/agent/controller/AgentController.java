package com.revu.agent.controller;

import com.revu.agent.dto.RecommendRequest;
import com.revu.agent.dto.RecommendResponse;
import com.revu.agent.service.ShoppingAgentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/agent")
@CrossOrigin(origins = "*")
@Validated
@Tag(name = "Agent", description = "AI 쇼핑 추천/대안 검색 API")
public class AgentController {

    private final ShoppingAgentService shoppingAgentService;

    public AgentController(ShoppingAgentService shoppingAgentService) {
        this.shoppingAgentService = shoppingAgentService;
    }

    @PostMapping("/recommend")
    @Operation(
        summary = "제품 추천/대안 검색 (POST)",
        description = "질의를 기반으로 AI 에이전트가 후보를 수집하고(툴 사용), DB에 누적 저장한 뒤 결과를 반환합니다. "
            + "excludeRiskTags를 전달하면 해당 단점/리스크가 없는 대안만 필터링합니다."
    )
    public RecommendResponse recommend(@Valid @RequestBody RecommendRequest request) {
        return shoppingAgentService.recommend(request);
    }

    @GetMapping("/recommend")
    @Operation(
        summary = "제품 추천/대안 검색 (GET)",
        description = "POST와 동일한 추천/대안 검색을 쿼리 파라미터로 수행합니다. 브라우저/Swagger에서 빠르게 테스트할 때 사용합니다."
    )
    public RecommendResponse recommendGet(
        @Parameter(description = "사용자 검색 질의", example = "가성비 4L 초음파 가습기")
        @RequestParam @NotBlank(message = "query는 필수입니다.") String query,
        @Parameter(description = "최대 예산(원)", example = "100000")
        @RequestParam(required = false) Integer maxBudget,
        @Parameter(description = "선호 타입", example = "초음파식")
        @RequestParam(required = false) String preferredType,
        @Parameter(description = "제외할 단점/리스크 태그(반복 가능)", example = "전기세 주의")
        @RequestParam(required = false) List<String> excludeRiskTags
    ) {
        return shoppingAgentService.recommend(new RecommendRequest(query, maxBudget, preferredType, excludeRiskTags));
    }
}
