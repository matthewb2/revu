import Link from "next/link";
import SearchResultsClient from "@/components/SearchResultsClient";
import type { RecommendResponse } from "@/data/products";

async function fetchRecommendations(query: string): Promise<RecommendResponse> {
  const baseUrl = process.env.BACKEND_API_URL || "http://localhost:8080";
  const res = await fetch(`${baseUrl}/api/agent/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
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

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "가습기" } = await searchParams;
  const query = q.trim() || "가습기";

  let data: RecommendResponse | null = null;
  let error: string | null = null;

  try {
    data = await fetchRecommendations(query);
  } catch (e) {
    error = e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.";
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* 상단 고정 헤더 + 검색바 */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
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
            <button
              type="submit"
              className="h-10 px-4 rounded-full bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 shrink-0"
            >
              검색
            </button>
          </form>
        </div>
      </header>

      {/* 메인 결과 영역 */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-5">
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
          <p className="mt-1 text-xs md:text-sm text-gray-500">
            AI 에이전트가 웹에서 수집한 정보와 실사용 후기 기반 추천·비추천 이유를 한눈에 비교하세요.
          </p>
        </div>

        {error ? (
          <div className="bg-white border border-rose-200 rounded-xl p-6 text-sm text-rose-700">
            <p className="font-semibold">추천 결과를 불러오지 못했습니다.</p>
            <p className="mt-2 text-rose-600">{error}</p>
            <p className="mt-3 text-gray-500">
              백엔드 서버(<code className="px-1 py-0.5 bg-gray-100 rounded">BACKEND_API_URL</code>, 기본값{" "}
              <code className="px-1 py-0.5 bg-gray-100 rounded">http://localhost:8080</code>)가 실행 중인지 확인하세요.
            </p>
          </div>
        ) : (
          <SearchResultsClient items={data?.items ?? []} />
        )}
      </main>
    </div>
  );
}
