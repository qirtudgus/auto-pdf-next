import { PageDuration } from "../@interface/sheet-music.interface";
import { PatternFormat } from "react-number-format";

export const PageDurations = ({
  pageDurations,
  onChangeMinutes,
  onChangeSeconds,
}: {
  pageDurations: PageDuration[];
  onChangeMinutes: (value: string, index: number) => void;
  onChangeSeconds: (value: string, index: number) => void;
}) => {
  return (
    <>
      {pageDurations.map((pageDuration, i) => {
        // 초기값을 mm:ss 형식으로 생성 (두 자리 숫자 형식)
        const initialValue = `${String(pageDuration.minutes).padStart(
          2,
          "0"
        )}:${String(pageDuration.seconds).padStart(2, "0")}`;
        return (
          <div key={i} className="mb-2 flex items-center gap-x-1">
            <p>{i + 1}페이지</p>
            <PatternFormat
              className="w-18 border border-gray-300 text-center"
              defaultValue={initialValue}
              format="##:##"
              // mask={["0", "0", "0", "0"]}
              // 입력 값 변경 시 콜백에서 ":" 기준으로 분리하여 각각 호출합니다.
              onValueChange={({ formattedValue }) => {
                // formattedValue가 "mm:ss" 형식이라고 가정
                const [minutes, seconds] = formattedValue.split(":");
                // 분 또는 초가 비어있을 경우 빈 문자열이 전달될 수 있으므로 기본값 0을 사용
                onChangeMinutes(minutes || "0", i);
                onChangeSeconds(seconds || "0", i);
              }}
            />
            <span>까지</span>
          </div>
        );
      })}
    </>
  );
};
