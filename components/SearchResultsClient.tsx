"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, ImageOff } from "lucide-react";
import {
  ProductItem,
  buildAlternativeSearchUrl,
  formatKSTDate,
  formatKSTTime,
} from "@/data/products";

function ProductThumbnail({
  src,
  alt,
  className,
  iconSize = 28,
}: {
  src: string | null;
  alt: string;
  className: string;
  iconSize?: number;
}) {
  const [broken, setBroken] = useState(false);
  const hasSrc = typeof src === "string" && src.trim().length > 0;

  if (!hasSrc || broken) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gray-100 text-gray-400`}
        aria-label={alt}
        role="img"
      >
        <ImageOff size={iconSize} strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setBroken(true)}
      loading="lazy"
    />
  );
}

export default function SearchResultsClient({
  items,
  activeExclude,
}: {
  items: ProductItem[];
  activeExclude?: string;
}) {
  const [selectedType, setSelectedType] = useState<string>("전체");
  const [sortBy, setSortBy] = useState<"default" | "priceAsc">("default");

  const types = ["전체", ...Array.from(new Set(items.map((i) => i.type)))];
  const filteredItems =
    selectedType === "전체" ? items : items.filter((i) => i.type === selectedType);
  const visibleItems =
    sortBy === "priceAsc"
      ? [...filteredItems].sort((a, b) => {
          const ap = a.price ?? Number.POSITIVE_INFINITY;
          const bp = b.price ?? Number.POSITIVE_INFINITY;
          return ap - bp;
        })
      : filteredItems;

  if (items.length === 0) {
    return (
      <div className="mx-4 md:mx-0 bg-white border border-gray-200 rounded-xl p-10 text-center">
        <p className="text-sm text-gray-600">
          {activeExclude
            ? `"${activeExclude}" 조건을 제외한 대안 제품을 찾지 못했습니다.`
            : "검색 결과가 없습니다."}
        </p>
        <Link
          href="/search?q=가습기"
          className="inline-block mt-4 px-4 py-2 rounded-full bg-gray-900 text-white text-xs font-medium hover:bg-gray-800"
        >
          전체 결과로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* 조건 필터 / 정렬 */}
      <div className="px-4 md:px-0 py-3 md:py-0 md:mb-4 flex flex-wrap items-center justify-between gap-3 bg-white md:bg-transparent border-b border-gray-100 md:border-0">
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs md:text-sm font-medium border transition ${
                selectedType === t
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">정렬</span>
          <button
            type="button"
            onClick={() => setSortBy("default")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              sortBy === "default"
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
            }`}
          >
            기본
          </button>
          <button
            type="button"
            onClick={() => setSortBy("priceAsc")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              sortBy === "priceAsc"
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
            }`}
          >
            가격 낮은순
          </button>
        </div>
      </div>

      {visibleItems.length === 0 && (
        <div className="mx-4 md:mx-0 bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          표시할 결과가 없습니다.
        </div>
      )}

      {/* 모바일 전용: 여백 없는 풀폭 리스트 + 회색 구분띠 */}
      <div className="md:hidden divide-y-8 divide-gray-100 border-t border-gray-100">
        {visibleItems.map((item) => (
          <article key={item.modelId} className="bg-white px-4 py-5">
            <div className="flex gap-3.5">
              <ProductThumbnail
                src={item.thumbnailUrl}
                alt={item.name}
                className="w-24 h-24 rounded-lg object-cover border border-gray-100 shrink-0"
                iconSize={28}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                    {item.type}
                  </span>
                  <span className="text-xs text-gray-400">
                    기준 {formatKSTDate(item.priceCheckedAt, "short")}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-gray-900 leading-snug">
                  {item.name}
                </h3>
                <p className="mt-1 text-lg font-bold text-gray-900">
                  {item.price ? `${item.price.toLocaleString()}원` : "가격 확인 필요"}
                </p>
                <p className="text-xs text-gray-500">
                  연간 예상 유지비 +{item.estimatedYearlyTcoExtra.toLocaleString()}원
                </p>
              </div>
            </div>

            {/* 추천 / 비추천 이유 + 대안 검색 링크 */}
            <div className="mt-4 pt-3.5 border-t border-gray-100 space-y-3 text-sm">
              <div>
                <span className="font-semibold text-emerald-700">추천 이유</span>
                <ul className="mt-1 space-y-1 text-gray-700 list-disc list-inside">
                  {item.pros.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="font-semibold text-rose-700">비추천·주의</span>
                <ul className="mt-1 space-y-1 text-gray-700 list-disc list-inside">
                  {item.cons.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>

                {/* 단점이 없는 대안 검색 링크 버튼 */}
                {item.riskTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.riskTags.map((tag) => (
                      <Link
                        key={tag}
                        href={buildAlternativeSearchUrl(item.category, tag)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition text-xs font-medium"
                      >
                        <span>#{tag} 없는 대안 보기 →</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              {item.shopLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition"
                >
                  {link.label}
                  <ExternalLink size={14} />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* 데스크톱 전용: 테이블형 리스트 + 상세 날짜 (2026.12.20) */}
      <div className="hidden md:block bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
              <th className="py-3 px-4 w-[24%]">제품</th>
              <th className="py-3 px-4 w-[14%]">가격 / 기준일</th>
              <th className="py-3 px-4 w-[22%]">추천 이유</th>
              <th className="py-3 px-4 w-[26%]">비추천 · 대안 찾기</th>
              <th className="py-3 px-4 w-[14%] text-right">구매 이동</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {visibleItems.map((item) => (
              <tr key={item.modelId} className="hover:bg-gray-50/70 transition align-top">
                <td className="py-4 px-4">
                  <div className="flex gap-3">
                    <ProductThumbnail
                      src={item.thumbnailUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover border border-gray-100 shrink-0"
                      iconSize={22}
                    />
                    <div>
                      <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600 mb-1">
                        {item.type}
                      </span>
                      <div className="font-semibold text-gray-900 leading-snug">
                        {item.name}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.riskTags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-base font-bold text-gray-900">
                    {item.price ? `${item.price.toLocaleString()}원` : "확인 필요"}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    유지비 +{item.estimatedYearlyTcoExtra.toLocaleString()}원/년
                  </div>
                  <div className="mt-1.5 text-[11px] text-gray-400">
                    {formatKSTDate(item.priceCheckedAt, "detailed")}{" "}
                    {formatKSTTime(item.priceCheckedAt)}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <ul className="space-y-1.5 text-xs text-gray-700 list-disc list-inside leading-relaxed">
                    {item.pros.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </td>
                <td className="py-4 px-4">
                  <ul className="space-y-1.5 text-xs text-gray-700 list-disc list-inside leading-relaxed">
                    {item.cons.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>

                  {/* 대안 검색 링크 */}
                  {item.riskTags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.riskTags.map((tag) => (
                        <Link
                          key={tag}
                          href={buildAlternativeSearchUrl(item.category, tag)}
                          className="inline-flex items-center px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition text-[11px] font-medium"
                        >
                          #{tag} 없는 대안 찾기 →
                        </Link>
                      ))}
                    </div>
                  )}
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-col gap-1.5 items-end">
                    {item.shopLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-medium hover:bg-gray-800 transition whitespace-nowrap"
                      >
                        {link.label}
                        <ExternalLink size={13} />
                      </a>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
