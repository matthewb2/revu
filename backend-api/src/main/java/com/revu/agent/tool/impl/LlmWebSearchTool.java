package com.revu.agent.tool.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.revu.agent.tool.WebSearchTool;
import com.revu.agent.tool.dto.CandidateProduct;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class LlmWebSearchTool implements WebSearchTool {

    private static final Logger log = LoggerFactory.getLogger(LlmWebSearchTool.class);

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String model;
    private final String baseUrl;
    private final String apiKey;

    public LlmWebSearchTool(
        @Value("${revu.agent.base-url}") String baseUrl,
        @Value("${revu.agent.api-key}") String apiKey,
        @Value("${revu.agent.model}") String model,
        ObjectMapper objectMapper
    ) {
        this.restClient = RestClient.builder()
            .baseUrl(baseUrl)
            .defaultHeader("Authorization", "Bearer " + apiKey)
            .build();
        this.model = model;
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
    }

    @Override
    public List<CandidateProduct> searchCandidates(String query) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                "REVU_AGENT_API_KEY가 설정되지 않았습니다. backend-api/.env에 REVU_AGENT_API_KEY(및 필요 시 REVU_AGENT_BASE_URL, REVU_AGENT_MODEL)를 설정하세요."
            );
        }

        String systemPrompt = """
            너는 제품 후보를 조사하는 AI 쇼핑 에이전트 '레뷰(Revu)'다.
            사용자의 질의에 맞는 후보 제품 3~5개를 찾아 아래 JSON으로만 응답하라.

            응답 스키마:
            {
              "items": [
                {
                  "modelId": "string (브랜드+모델 식별자, 영문/숫자/하이픈)",
                  "name": "string (제품명)",
                  "category": "string",
                  "type": "string",
                  "brand": "string",
                  "price": 12345,
                  "estimatedYearlyTcoExtra": 12345,
                  "pros": ["추천 이유 1", "추천 이유 2"],
                  "cons": ["비추천/주의 1", "비추천/주의 2"],
                  "riskTags": ["태그1", "태그2"]
                }
              ]
            }

            규칙:
            - pros/cons/riskTags는 반드시 문자열 배열
            - price/estimatedYearlyTcoExtra는 정수 또는 null
            - 실사용 후기 관점의 장단점을 반영
            - 순수 JSON 객체만 반환 (설명/마크다운 금지)
            """;

        Map<String, Object> body = Map.of(
            "model", model,
            "temperature", 0.2,
            "messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", "질의: " + query + "\n\n반드시 JSON 객체만 반환하세요.")
            )
        );

        log.info("WebSearchTool request: baseUrl={}, model={}, query={}", baseUrl, model, query);

        String rawResponse;
        try {
            rawResponse = restClient.post()
                .uri("/chat/completions")
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);
        } catch (RestClientResponseException e) {
            String upstreamBody = e.getResponseBodyAsString();
            log.error("WebSearchTool upstream error: status={}, body={}", e.getStatusCode(), upstreamBody, e);
            throw new IllegalStateException("AI 에이전트 API 호출 실패: HTTP " + e.getStatusCode().value() + " / " + truncate(upstreamBody, 1000), e);
        } catch (Exception e) {
            log.error("WebSearchTool call failed: baseUrl={}, model={}", baseUrl, model, e);
            throw new IllegalStateException("AI 에이전트 API 호출 실패: " + e.getMessage(), e);
        }

        log.debug("WebSearchTool raw response (truncated): {}", truncate(rawResponse, 2000));

        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            String jsonText = extractJsonObject(content);
            JsonNode parsedNode = objectMapper.readTree(jsonText);
            JsonNode itemsNode = parsedNode.isArray() ? parsedNode : parsedNode.path("items");

            if (itemsNode.isMissingNode() || itemsNode.isNull() || !itemsNode.isArray()) {
                throw new IllegalStateException("응답에 items 배열이 없습니다. content=" + truncate(jsonText, 500));
            }

            normalizeItems(itemsNode);

            return objectMapper.convertValue(itemsNode, new TypeReference<List<CandidateProduct>>() {});
        } catch (Exception e) {
            log.error("WebSearchTool parse failed. rawResponse={}", truncate(rawResponse, 4000), e);
            throw new IllegalStateException("AI 에이전트 웹 검색 결과 파싱 실패: " + e.getMessage() + " / raw=" + truncate(rawResponse, 1000), e);
        }
    }

    private void normalizeItems(JsonNode itemsNode) {
        if (!itemsNode.isArray()) return;
        for (JsonNode itemNode : itemsNode) {
            if (!(itemNode instanceof ObjectNode item)) continue;
            normalizeStringListField(item, "pros");
            normalizeStringListField(item, "cons");
            normalizeStringListField(item, "riskTags");
            normalizeIntegerField(item, "price");
            normalizeIntegerField(item, "estimatedYearlyTcoExtra");
            if (!item.hasNonNull("modelId")) item.put("modelId", "unknown-" + Math.abs(item.path("name").asText("").hashCode()));
            if (!item.hasNonNull("name")) item.put("name", "이름 미상");
            if (!item.hasNonNull("category")) item.put("category", "기타");
            if (!item.hasNonNull("type")) item.put("type", "기타");
            if (!item.hasNonNull("brand")) item.put("brand", "기타");
        }
    }

    private void normalizeStringListField(ObjectNode item, String field) {
        JsonNode node = item.get(field);
        if (node == null || node.isNull()) { item.putArray(field); return; }
        if (node.isArray()) return;
        if (node.isTextual()) {
            String text = node.asText().trim();
            ArrayNode arr = item.putArray(field);
            if (text.isEmpty()) return;
            String[] parts = text.split("\\r?\\n|\\s*[•\\-]\\s+|\\s*\\d+\\.\\s+");
            for (String part : parts) {
                String cleaned = part.trim();
                if (!cleaned.isEmpty()) arr.add(cleaned);
            }
            if (arr.isEmpty()) arr.add(text);
            return;
        }
        ArrayNode arr = item.putArray(field);
        arr.add(node.asText());
    }

    private void normalizeIntegerField(ObjectNode item, String field) {
        JsonNode node = item.get(field);
        if (node == null || node.isNull() || node.isNumber()) return;
        if (node.isTextual()) {
            String digits = node.asText().replaceAll("[^0-9-]", "");
            if (digits.isEmpty() || digits.equals("-")) item.putNull(field);
            else {
                try { item.put(field, Long.parseLong(digits)); }
                catch (NumberFormatException e) { item.putNull(field); }
            }
        }
    }

    private static String extractJsonObject(String content) {
        if (content == null) return "{}";
        String trimmed = content.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline >= 0 && lastFence > firstNewline) {
                trimmed = trimmed.substring(firstNewline + 1, lastFence).trim();
            }
        }
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) return trimmed.substring(start, end + 1);
        return trimmed;
    }

    private static String truncate(String value, int max) {
        if (value == null) return "null";
        return value.length() <= max ? value : value.substring(0, max) + "...(truncated)";
    }
}
