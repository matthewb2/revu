export interface ProductItem {
  modelId: string;
  name: string;
  category: string;
  type: string;
  brand: string;
  thumbnailUrl: string | null;
  price: number | null;
  estimatedYearlyTcoExtra: number;
  pros: string[];
  cons: string[];
  riskTags: string[];
  shopLinks: { label: string; url: string }[];
  priceCheckedAt: string; // UTC ISO 8601
}

export interface RecommendResponse {
  query: string;
  analyzedAt: string;
  fromCache: boolean;
  items: ProductItem[];
}

// UTC 시각 문자열 -> 한국시간(UTC+9) 포맷 변환
export function formatKSTDate(utcString: string, variant: "short" | "detailed"): string {
  const date = new Date(utcString);
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(kst.getUTCDate()).padStart(2, "0");

  if (variant === "short") {
    return `${mm}/${dd}`; // 모바일용: 12/20
  }
  return `${yyyy}.${mm}.${dd}`; // 데스크톱용: 2026.12.20
}

export function formatKSTTime(utcString: string): string {
  const date = new Date(utcString);
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const hh = String(kst.getUTCHours()).padStart(2, "0");
  const min = String(kst.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${min}`;
}
