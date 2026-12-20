package com.revu.agent.tool.impl;

import com.revu.agent.dto.ProductItemDto.ShopLinkDto;
import com.revu.agent.tool.PriceLookupTool;
import com.revu.agent.tool.dto.PriceInfo;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class SearchLinkPriceLookupTool implements PriceLookupTool {

    private static final Logger log = LoggerFactory.getLogger(SearchLinkPriceLookupTool.class);

    @Override
    public PriceInfo lookup(String productName, String brand) {
        String keyword = buildKeyword(productName, brand);
        String q = URLEncoder.encode(keyword, StandardCharsets.UTF_8);

        List<ShopLinkDto> links = List.of(
            new ShopLinkDto("네이버 쇼핑", "https://search.shopping.naver.com/search/all?query=" + q),
            new ShopLinkDto("쿠팡", "https://www.coupang.com/np/search?component=&q=" + q),
            new ShopLinkDto("11번가", "https://search.11st.co.kr/Search.tmall?kwd=" + q),
            new ShopLinkDto("G마켓", "https://browse.gmarket.co.kr/search?keyword=" + q)
        );

        log.info("PriceLookup links generated: keyword='{}', count={}", keyword, links.size());
        return new PriceInfo(null, links);
    }

    private String buildKeyword(String productName, String brand) {
        String name = productName == null ? "" : productName.trim();
        String b = brand == null ? "" : brand.trim();
        if (name.isEmpty()) return b;
        if (b.isEmpty()) return name;
        // 브랜드가 제품명에 이미 포함되어 있으면 중복 방지
        if (name.toLowerCase().contains(b.toLowerCase())) return name;
        return b + " " + name;
    }
}
