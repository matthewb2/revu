package com.revu.agent.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.revu.agent.dto.ProductItemDto;
import com.revu.agent.dto.ProductItemDto.ShopLinkDto;
import com.revu.agent.dto.RecommendRequest;
import com.revu.agent.dto.RecommendResponse;
import com.revu.agent.entity.ProductInsightEntity;
import com.revu.agent.repository.ProductInsightRepository;
import com.revu.agent.tool.ImageLookupTool;
import com.revu.agent.tool.PriceLookupTool;
import com.revu.agent.tool.WebSearchTool;
import com.revu.agent.tool.dto.CandidateProduct;
import com.revu.agent.tool.dto.PriceInfo;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShoppingAgentService {

    private static final Logger log = LoggerFactory.getLogger(ShoppingAgentService.class);
    private static final Duration CACHE_TTL = Duration.ofHours(24);

    private final ProductInsightRepository repository;
    private final WebSearchTool webSearchTool;
    private final PriceLookupTool priceLookupTool;
    private final ImageLookupTool imageLookupTool;
    private final ObjectMapper objectMapper;
    private final boolean cacheEnabled;

    public ShoppingAgentService(
        ProductInsightRepository repository,
        WebSearchTool webSearchTool,
        PriceLookupTool priceLookupTool,
        ImageLookupTool imageLookupTool,
        ObjectMapper objectMapper,
        @Value("${revu.cache.enabled:false}") boolean cacheEnabled
    ) {
        this.repository = repository;
        this.webSearchTool = webSearchTool;
        this.priceLookupTool = priceLookupTool;
        this.imageLookupTool = imageLookupTool;
        this.objectMapper = objectMapper;
        this.cacheEnabled = cacheEnabled;
    }

    @Transactional
    public RecommendResponse recommend(RecommendRequest request) {
        String normalizedQuery = request.query().trim();
        Instant nowUtc = Instant.now();
        Instant cutoffUtc = nowUtc.minus(CACHE_TTL);

        log.info("Recommend request: query='{}', cacheEnabled={}, cutoffUtc={}", normalizedQuery, cacheEnabled, cutoffUtc);

        // 1) 캐시 조회 (데이터 수집 단계에서는 revu.cache.enabled=false 로 비활성화)
        if (cacheEnabled) {
            List<ProductInsightEntity> cached =
                repository.findBySourceQueryIgnoreCaseAndUpdatedAtAfter(normalizedQuery, cutoffUtc);

            if (!cached.isEmpty()) {
                log.info("Cache HIT: query='{}', count={}", normalizedQuery, cached.size());
                List<ProductItemDto> items = cached.stream().map(this::toDto).toList();
                return new RecommendResponse(normalizedQuery, nowUtc, true, items);
            }
            log.info("Cache MISS: query='{}' -> calling tools", normalizedQuery);
        } else {
            log.info("Cache DISABLED (collecting mode): query='{}' -> calling tools", normalizedQuery);
        }

        // 2) 툴 기반 수집: 후보 검색 -> 가격/링크 조회 -> 이미지 조회
        List<CandidateProduct> candidates = webSearchTool.searchCandidates(normalizedQuery);
        log.info("WebSearchTool returned {} candidates for query='{}'", candidates.size(), normalizedQuery);

        List<ProductItemDto> searchedItems = candidates.stream()
            .map(candidate -> enrichCandidate(candidate, nowUtc))
            .toList();

        // 3) 검색 결과를 DB에 저장 (동일 model_id는 최신 내용으로 갱신)
        List<ProductInsightEntity> entities = searchedItems.stream()
            .map(item -> toEntity(item, normalizedQuery, nowUtc))
            .toList();
        repository.saveAll(entities);
        log.info("Saved {} items to DB for query='{}'", entities.size(), normalizedQuery);

        return new RecommendResponse(normalizedQuery, nowUtc, false, searchedItems);
    }

    private ProductItemDto enrichCandidate(CandidateProduct candidate, Instant nowUtc) {
        String name = candidate.name();
        String brand = candidate.brand();

        PriceInfo priceInfo = safePriceLookup(name, brand);
        String thumbnailUrl = safeImageLookup(name, brand, candidate.category());

        Integer price = candidate.price() != null ? candidate.price() : (priceInfo != null ? priceInfo.price() : null);
        List<ShopLinkDto> shopLinks = (priceInfo != null && priceInfo.shopLinks() != null && !priceInfo.shopLinks().isEmpty())
            ? priceInfo.shopLinks()
            : List.of();

        log.info("Enriched candidate: name='{}', price={}, shopLinks={}, thumbnail={}",
            name, price, shopLinks.size(), thumbnailUrl != null ? "yes" : "null");

        return new ProductItemDto(
            candidate.modelId(),
            candidate.name(),
            candidate.category(),
            candidate.type(),
            candidate.brand(),
            thumbnailUrl,
            price,
            candidate.estimatedYearlyTcoExtra() != null ? candidate.estimatedYearlyTcoExtra() : 0,
            candidate.pros(),
            candidate.cons(),
            candidate.riskTags(),
            shopLinks,
            nowUtc
        );
    }

    private PriceInfo safePriceLookup(String name, String brand) {
        try {
            return priceLookupTool.lookup(name, brand);
        } catch (Exception e) {
            log.warn("PriceLookupTool failed for name='{}', brand='{}': {}", name, brand, e.getMessage(), e);
            return null;
        }
    }

    private String safeImageLookup(String name, String brand, String category) {
        try {
            return imageLookupTool.lookup(name, brand, category);
        } catch (Exception e) {
            log.warn("ImageLookupTool failed for name='{}', brand='{}': {}", name, brand, e.getMessage(), e);
            return null;
        }
    }

    private ProductInsightEntity toEntity(ProductItemDto dto, String query, Instant nowUtc) {
        try {
            return new ProductInsightEntity(
                dto.modelId(),
                dto.name(),
                dto.category(),
                dto.type(),
                dto.brand(),
                dto.thumbnailUrl(),
                dto.price(),
                dto.estimatedYearlyTcoExtra(),
                objectMapper.writeValueAsString(dto.pros()),
                objectMapper.writeValueAsString(dto.cons()),
                objectMapper.writeValueAsString(dto.riskTags()),
                objectMapper.writeValueAsString(dto.shopLinks()),
                query,
                dto.priceCheckedAt() != null ? dto.priceCheckedAt() : nowUtc,
                nowUtc
            );
        } catch (Exception e) {
            throw new IllegalStateException("JSON 직렬화 실패: " + dto.modelId(), e);
        }
    }

    private ProductItemDto toDto(ProductInsightEntity entity) {
        try {
            return new ProductItemDto(
                entity.getModelId(),
                entity.getName(),
                entity.getCategory(),
                entity.getType(),
                entity.getBrand(),
                entity.getThumbnailUrl(),
                entity.getPrice(),
                entity.getEstimatedYearlyTcoExtra(),
                objectMapper.readValue(entity.getProsJson(), new TypeReference<List<String>>() {}),
                objectMapper.readValue(entity.getConsJson(), new TypeReference<List<String>>() {}),
                objectMapper.readValue(entity.getRiskTagsJson(), new TypeReference<List<String>>() {}),
                objectMapper.readValue(entity.getShopLinksJson(), new TypeReference<List<ShopLinkDto>>() {}),
                entity.getPriceCheckedAt()
            );
        } catch (Exception e) {
            throw new IllegalStateException("JSON 역직렬화 실패: " + entity.getModelId(), e);
        }
    }
}
