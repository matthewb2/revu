package com.revu.agent.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI revuOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Revu Agent API")
                .description("AI 쇼핑 에이전트 추천 API (검색/대안 추천, PostgreSQL 캐시/누적 저장)")
                .version("v1"));
    }
}
