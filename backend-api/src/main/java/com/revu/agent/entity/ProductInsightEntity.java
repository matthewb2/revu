package com.revu.agent.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(
    name = "product_insights",
    indexes = {
        @Index(name = "idx_product_insights_query", columnList = "source_query, updated_at")
    }
)
public class ProductInsightEntity {

    @Id
    @Column(name = "model_id", length = 120)
    private String modelId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(nullable = false, length = 100)
    private String type;

    @Column(nullable = false, length = 100)
    private String brand;

    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    private Integer price;

    @Column(name = "estimated_yearly_tco_extra")
    private Integer estimatedYearlyTcoExtra;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "pros_json", columnDefinition = "jsonb", nullable = false)
    private String prosJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "cons_json", columnDefinition = "jsonb", nullable = false)
    private String consJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "risk_tags_json", columnDefinition = "jsonb", nullable = false)
    private String riskTagsJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "shop_links_json", columnDefinition = "jsonb", nullable = false)
    private String shopLinksJson;

    @Column(name = "source_query", nullable = false)
    private String sourceQuery;

    @Column(name = "price_checked_at", nullable = false)
    private Instant priceCheckedAt; // UTC

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt; // UTC

    protected ProductInsightEntity() {}

    public ProductInsightEntity(
        String modelId, String name, String category, String type, String brand,
        String thumbnailUrl, Integer price, Integer estimatedYearlyTcoExtra,
        String prosJson, String consJson, String riskTagsJson, String shopLinksJson,
        String sourceQuery, Instant priceCheckedAt, Instant updatedAt
    ) {
        this.modelId = modelId;
        this.name = name;
        this.category = category;
        this.type = type;
        this.brand = brand;
        this.thumbnailUrl = thumbnailUrl;
        this.price = price;
        this.estimatedYearlyTcoExtra = estimatedYearlyTcoExtra;
        this.prosJson = prosJson;
        this.consJson = consJson;
        this.riskTagsJson = riskTagsJson;
        this.shopLinksJson = shopLinksJson;
        this.sourceQuery = sourceQuery;
        this.priceCheckedAt = priceCheckedAt;
        this.updatedAt = updatedAt;
    }

    // Getter 생략 (Lombok @Getter 사용 가능)
    public String getModelId() { return modelId; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getType() { return type; }
    public String getBrand() { return brand; }
    public String getThumbnailUrl() { return thumbnailUrl; }
    public Integer getPrice() { return price; }
    public Integer getEstimatedYearlyTcoExtra() { return estimatedYearlyTcoExtra; }
    public String getProsJson() { return prosJson; }
    public String getConsJson() { return consJson; }
    public String getRiskTagsJson() { return riskTagsJson; }
    public String getShopLinksJson() { return shopLinksJson; }
    public Instant getPriceCheckedAt() { return priceCheckedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
