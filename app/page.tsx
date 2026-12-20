"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const QUICK_QUERIES = [
  "원룸에서 밤에 조용하게 쓸 가습기",
  "아기 있는 집 가열식 가습기",
  "전기세 적게 나오는 가습기",
  "가성비 4L 초음파 가습기",
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-2xl text-center">
        {/* 브랜드 로고 */}
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
          레뷰 <span className="text-gray-400 font-light">Revu</span>
        </h1>
        <p className="mt-3 text-sm md:text-base text-gray-500">
          장바구니에 담기 전, 추천 이유와 비추천 단점부터 확인하는 AI 쇼핑 에이전트
        </p>

        {/* 검색창 */}
        <form onSubmit={handleSubmit} className="mt-8 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="예: 원룸에서 조용하게 쓸 가습기 추천해줘"
              className="w-full h-12 md:h-14 pl-5 pr-4 rounded-full border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
            />
          </div>
          <button
            type="submit"
            className="h-12 md:h-14 px-6 md:px-7 rounded-full bg-gray-900 text-white text-sm md:text-base font-medium hover:bg-gray-800 transition shrink-0"
          >
            검색
          </button>
        </form>

        {/* 추천 질문 태그 */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {QUICK_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => router.push(`/search?q=${encodeURIComponent(q)}`)}
              className="px-3.5 py-1.5 rounded-full border border-gray-200 bg-gray-50 text-xs md:text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* 하단 안내 */}
      <footer className="mt-20 text-xs text-gray-400">
        * AI 에이전트가 웹에서 수집·분석한 결과를 기반으로 표시합니다. 모든 시각은 한국시간(KST)으로 표시됩니다.
      </footer>
    </main>
  );
}
