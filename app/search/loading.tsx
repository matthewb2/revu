import Link from "next/link";

export default function SearchLoading() {
  const skeletonRows = [1, 2, 3];

  return (
    <div className="min-h-screen bg-white md:bg-gray-50 text-gray-900">
      {/* 상단 고정 헤더 스켈레톤 */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 md:gap-4">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-gray-900 shrink-0"
          >
            레뷰 <span className="text-gray-400 font-normal text-sm">Revu</span>
          </Link>
          <div className="flex-1 flex items-center gap-2">
            <div className="w-full max-w-xl h-10 rounded-full bg-gray-100 animate-pulse" />
            <div className="w-16 h-10 rounded-full bg-gray-200 animate-pulse shrink-0" />
          </div>
        </div>
      </header>

      {/* 메인 스켈레톤 영역 */}
      <main className="max-w-6xl mx-auto px-0 md:px-4 py-4 md:py-6">
        {/* 제목 / 배지 영역 */}
        <div className="px-4 md:px-0 mb-4 md:mb-5 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-52 rounded bg-gray-200 animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-gray-100 animate-pulse" />
          </div>
          <div className="h-4 w-80 max-w-full rounded bg-gray-100 animate-pulse" />
        </div>

        {/* 모바일: 제목과 첫 결과 사이 회색 구분띠 */}
        <div className="h-2 bg-gray-100 md:hidden" />

        {/* 필터 칩 스켈레톤 */}
        <div className="px-4 md:px-0 py-3 md:py-0 md:mb-4 flex gap-2">
          <div className="h-8 w-14 rounded-full bg-gray-200 animate-pulse" />
          <div className="h-8 w-20 rounded-full bg-gray-100 animate-pulse" />
          <div className="h-8 w-20 rounded-full bg-gray-100 animate-pulse" />
          <div className="h-8 w-24 rounded-full bg-gray-100 animate-pulse ml-auto hidden md:block" />
        </div>

        {/* 모바일 전용: 여백 없는 풀폭 리스트 + 회색 구분띠 */}
        <div className="md:hidden divide-y-8 divide-gray-100 border-t border-gray-100">
          {skeletonRows.map((n) => (
            <div key={n} className="bg-white px-4 py-5 animate-pulse">
              <div className="flex gap-3.5">
                <div className="w-24 h-24 rounded-lg bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between gap-2">
                    <div className="h-5 w-16 rounded bg-gray-100" />
                    <div className="h-4 w-12 rounded bg-gray-100" />
                  </div>
                  <div className="h-5 w-4/5 rounded bg-gray-200" />
                  <div className="h-6 w-28 rounded bg-gray-200" />
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-gray-100 space-y-3">
                <div className="space-y-1.5">
                  <div className="h-4 w-20 rounded bg-emerald-100/70" />
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-11/12 rounded bg-gray-100" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-4 w-24 rounded bg-rose-100/70" />
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-5/6 rounded bg-gray-100" />
                </div>
                <div className="flex gap-2">
                  <div className="h-7 w-32 rounded-full bg-rose-50" />
                  <div className="h-7 w-28 rounded-full bg-rose-50" />
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <div className="h-10 flex-1 rounded-lg bg-gray-200" />
                <div className="h-10 flex-1 rounded-lg bg-gray-100" />
              </div>
            </div>
          ))}
        </div>

        {/* 데스크톱 전용: 테이블형 스켈레톤 */}
        <div className="hidden md:block bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 grid grid-cols-12 gap-4">
            <div className="h-4 col-span-3 rounded bg-gray-200" />
            <div className="h-4 col-span-2 rounded bg-gray-200" />
            <div className="h-4 col-span-3 rounded bg-gray-200" />
            <div className="h-4 col-span-2 rounded bg-gray-200" />
            <div className="h-4 col-span-2 rounded bg-gray-200" />
          </div>
          <div className="divide-y divide-gray-200">
            {skeletonRows.map((n) => (
              <div key={n} className="px-4 py-5 grid grid-cols-12 gap-4 animate-pulse">
                <div className="col-span-3 flex gap-3">
                  <div className="w-16 h-16 rounded-lg bg-gray-200 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-14 rounded bg-gray-100" />
                    <div className="h-4 w-full rounded bg-gray-200" />
                  </div>
                </div>
                <div className="col-span-2 space-y-2">
                  <div className="h-5 w-24 rounded bg-gray-200" />
                  <div className="h-3 w-28 rounded bg-gray-100" />
                  <div className="h-3 w-20 rounded bg-gray-100" />
                </div>
                <div className="col-span-3 space-y-2">
                  <div className="h-3.5 w-full rounded bg-gray-100" />
                  <div className="h-3.5 w-11/12 rounded bg-gray-100" />
                </div>
                <div className="col-span-2 space-y-2">
                  <div className="h-3.5 w-full rounded bg-gray-100" />
                  <div className="h-3.5 w-4/5 rounded bg-gray-100" />
                  <div className="h-6 w-36 rounded-full bg-rose-50" />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <div className="h-8 w-full rounded-lg bg-gray-200" />
                  <div className="h-8 w-full rounded-lg bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
