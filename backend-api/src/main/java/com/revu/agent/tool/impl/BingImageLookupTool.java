package com.revu.agent.tool.impl;

import com.revu.agent.tool.ImageLookupTool;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class BingImageLookupTool implements ImageLookupTool {

    private static final Logger log = LoggerFactory.getLogger(BingImageLookupTool.class);

    private final HttpClient client = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(3))
        .followRedirects(HttpClient.Redirect.NORMAL)
        .build();

    @Override
    public String lookup(String productName, String brand, String category) {
        String query = buildQuery(productName, brand, category);
        if (query.isBlank()) {
            return null;
        }

        String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
        String url = "https://tse2.mm.bing.net/th?q=" + encoded + "&w=320&h=320&c=7&rs=1&p=0&mkt=ko-KR&adlt=moderate";

        if (isReachableImage(url)) {
            log.info("ImageLookup OK: query='{}' url={}", query, url);
            return url;
        }

        // fallback: 다른 Bing thumbnail host 시도
        String url2 = "https://tse4.mm.bing.net/th?q=" + encoded + "&w=320&h=320&c=7&rs=1&p=0&mkt=ko-KR&adlt=moderate";
        if (isReachableImage(url2)) {
            log.info("ImageLookup OK (fallback host): query='{}' url={}", query, url2);
            return url2;
        }

        log.warn("ImageLookup failed for query='{}'", query);
        return null;
    }

    private String buildQuery(String productName, String brand, String category) {
        StringBuilder sb = new StringBuilder();
        if (brand != null && !brand.isBlank()) sb.append(brand.trim()).append(" ");
        if (productName != null && !productName.isBlank()) sb.append(productName.trim()).append(" ");
        if (category != null && !category.isBlank()) sb.append(category.trim());
        return sb.toString().trim();
    }

    private boolean isReachableImage(String url) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(5))
                .GET()
                .header("User-Agent", "Mozilla/5.0")
                .build();
            HttpResponse<byte[]> response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
            int status = response.statusCode();
            String contentType = response.headers().firstValue("content-type").orElse("").toLowerCase();
            boolean ok = status >= 200 && status < 300
                && contentType.startsWith("image/")
                && response.body() != null
                && response.body().length > 1000;
            if (!ok) {
                log.debug("ImageLookup not usable: status={}, contentType={}, size={}, url={}",
                    status, contentType, response.body() == null ? 0 : response.body().length, url);
            }
            return ok;
        } catch (Exception e) {
            log.debug("ImageLookup check failed: url={}, err={}", url, e.toString());
            return false;
        }
    }
}
