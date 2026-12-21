package com.revu.agent.repository;

import com.revu.agent.entity.ProductInsightEntity;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductInsightRepository extends JpaRepository<ProductInsightEntity, String> {

    // 최근 cutoffUtc 이후에 저장된 동일 질의 결과 조회
    List<ProductInsightEntity> findBySourceQueryIgnoreCaseAndUpdatedAtAfter(
        String sourceQuery,
        Instant cutoffUtc
    );

    // 동일 질의의 누적 결과 조회 (최신순)
    List<ProductInsightEntity> findBySourceQueryIgnoreCaseOrderByUpdatedAtDesc(String sourceQuery);
}
