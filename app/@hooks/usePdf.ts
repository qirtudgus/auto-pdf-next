// hooks/usePdf.ts
import useSWR from "swr";
import { SheetMusic } from "../@interface/sheet-music.interface";

// fetcher 함수는 SWR 키가 배열인 경우를 지원하도록 작성합니다.
// 첫 번째 요소는 URL, 두 번째 요소는 userId가 전달됩니다.
const fetcher = async <T>([url, userId]: [string, string]): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      // 헤더에 userId를 추가합니다.
      "user-id": userId,
    },
  });

  if (!response.ok) {
    throw new Error("데이터 패칭 실패");
  }
  return response.json();
};

// SWR 키를 배열로 전달하여 userId를 함께 전달합니다.
export const usePdf = (userId?: string) => {
  return useSWR<SheetMusic[]>(
    userId ? ["/api/sheet-music", userId] : null,
    fetcher
  );
};
