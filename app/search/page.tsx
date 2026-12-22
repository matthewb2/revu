import { Suspense } from "react";
import Link from "next/link";
import SearchResultsClient from "@/components/SearchResultsClient";
import type { RecommendResponse } from "@/data/products";

async function fetchRecommendations(query: string, exclude?: string): Promise<RecommendResponse> {
  const baseUrl = process.env.BACKEND_API_URL;
  const res = await fetch(`${baseUrl}/api/agent/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      excludeRiskTags: exclude ? [exclude] : [],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let detail = text;
    try {
      const json = JSON.parse(text) as { message?: string; exception?: string; upstreamBody?: string };
      const parts = [json.message, json.upstreamBody ? `upstream=${json.upstreamBody}` : null].filter(Boolean);
      if (parts.length > 0) detail = parts.join(" | ");
    } catch {
      // ignore JSON parse error
    }
    throw new Error(`백엔드 응답 오류 (${res.status}): ${detail.slice(0, 800)}`);
  }

  return (await res.json()) as RecommendResponse;
}

function SearchResultsSkeleton() {
  return (
    <>
      <div className="px-4 md:px-0 py-3 md:py-0 md:mb-4 flex gap-2">
        <div className="h-8 w-14 rounded-full bg-gray-200 animate-pulse" />
        <div className="h-8 w-20 rounded-full bg-gray-100 animate-pulse" />
        <div className="h-8 w-24 rounded-full bg-gray-100 animate-pulse ml-auto" />
      </div>
      <div className="md:hidden divide-y-8 divide-gray-100 border-t border-gray-100">
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white px-4 py-5 animate-pulse space-y-3">
            <div className="flex gap-3.5">
              <div className="w-24 h-24 rounded-lg bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-4/5 rounded bg-gray-200" />
                <div className="h-6 w-28 rounded bg-gray-200" />
                <div className="h-4 w-24 rounded bg-gray-100" />
              </div>
            </div>
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-11/12 rounded bg-gray-100" />
            <div className="h-10 w-full rounded-lg bg-gray-200" />
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white border border-gray-200 rounded-xl p-6 animate-pulse space-y-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-24 w-full rounded bg-gray-100" />
        ))}
      </div>
    </>
  );
}

async function SearchResultsSection({
  query,
  excludeTag,
}: {
  query: string;
  excludeTag?: string;
}) {
  let data: RecommendResponse | null = null;
  let error: string | null = null;

  try {
    data = await fetchRecommendations(query, excludeTag);
  } catch (e) {
    error = e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.";
  }

  return (
    <>
      <div className="px-4 md:px-0 mb-4 md:mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900">
            &ldquo;{query}&rdquo; 추천 비교 결과
          </h2>
          {data?.fromCache && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
              캐시됨 (DB)
            </span>
          )}
          {data && !data.fromCache && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
              AI 실시간 분석
            </span>
          )}
        </div>

        {excludeTag ? (
          <div className="mt-2 flex items-center gap-2 flex-wrap text-xs md:text-sm">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-medium">
              제외됨: {excludeTag}
              <Link
                href={`/search?q=${encodeURIComponent(query)}`}
                className="ml-1 text-rose-500 hover:text-rose-800 font-bold"
                title="제외 조건 해제"
              >
                ×
              </Link>
            </span>
            <span className="text-gray-500">
              해당 단점이 없는 대안 {data?.items.length ?? 0}개를 찾았습니다.
            </span>
          </div>
        ) : (
          <p className="mt-1 text-xs md:text-sm text-gray-500">
            각 제품의 비추천·주의 태그를 클릭하면 해당 단점이 없는 대안 제품을 바로 검색합니다.
          </p>
        )}
      </div>

      <div className="h-2 bg-gray-100 md:hidden" />

      {error ? (
        <div className="mx-4 md:mx-0 mt-4 md:mt-0 bg-white border border-rose-200 rounded-xl p-6 text-sm text-rose-700">
          <p className="font-semibold">추천 결과를 불러오지 못했습니다.</p>
          <p className="mt-2 text-rose-600 break-words">{error}</p>
          <p className="mt-3 text-gray-500">
            백엔드 서버(<code className="px-1 py-0.5 bg-gray-100 rounded">BACKEND_API_URL</code>, 기본값{" "}
            <code className="px-1 py-0.5 bg-gray-100 rounded">http://localhost:8080</code>)가 실행 중인지 확인하세요.
          </p>
        </div>
      ) : (
        <SearchResultsClient items={data?.items ?? []} activeExclude={excludeTag} />
      )}
    </>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; exclude?: string }>;
}) {
  const { q = "가습기", exclude } = await searchParams;
  const query = q.trim() || "가습기";
  const excludeTag = exclude?.trim() || undefined;

  return (
    <div className="min-h-screen bg-white md:bg-gray-50 text-gray-900">
      {/* 상단 고정 헤더 + 검색바 */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 md:gap-4">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-gray-900 shrink-0"
          >
            레뷰 <span className="text-gray-400 font-normal text-sm">Revu</span>
          </Link>
          <form action="/search" method="GET" className="flex-1 flex items-center gap-2">
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="어떤 제품을 찾고 계신가요?"
              className="w-full max-w-xl h-10 px-4 rounded-full border border-gray-300 bg-gray-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
            {excludeTag && <input type="hidden" name="exclude" value={excludeTag} />}
            <button
              type="submit"
              className="h-10 px-4 rounded-full bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 shrink-0"
            >
              검색
            </button>
          </form>
        </div>
      </header>

      {/* 메인 결과 영역: 모바일은 좌우 여백 제거(px-0) */}
      <main className="max-w-6xl mx-auto px-0 md:px-4 py-4 md:py-6">
        <Suspense key={`${query}:${excludeTag ?? ""}`} fallback={<SearchResultsSkeleton />}>
          <SearchResultsSection query={query} excludeTag={excludeTag} />
        </Suspense>
      </main>
    </div>
  );
}
