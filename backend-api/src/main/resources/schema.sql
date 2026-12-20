CREATE TABLE IF NOT EXISTS product_insights (
    model_id                   VARCHAR(120) PRIMARY KEY,
    name                       VARCHAR(255) NOT NULL,
    category                   VARCHAR(100) NOT NULL,
    type                       VARCHAR(100) NOT NULL,
    brand                      VARCHAR(100) NOT NULL,
    thumbnail_url              TEXT,
    price                      INTEGER,
    estimated_yearly_tco_extra INTEGER DEFAULT 0,
    pros_json                  JSONB NOT NULL,
    cons_json                  JSONB NOT NULL,
    risk_tags_json             JSONB NOT NULL,
    shop_links_json            JSONB NOT NULL,
    source_query               VARCHAR(255) NOT NULL,
    price_checked_at           TIMESTAMPTZ NOT NULL, -- UTC
    updated_at                 TIMESTAMPTZ NOT NULL  -- UTC
);

CREATE INDEX IF NOT EXISTS idx_product_insights_query
    ON product_insights (source_query, updated_at DESC);
