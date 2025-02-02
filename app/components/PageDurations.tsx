import { PageDuration } from "../@interface/sheet-music.interface";
import { NumericFormat } from "react-number-format";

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
      {pageDurations.map((pageDuration, i) => (
        <div key={i} className="mb-2 flex items-center gap-x-1">
          <p>{i + 1}페이지</p>
          <NumericFormat
            className="w-10 border border-gray-300"
            value={pageDuration.minutes}
            onValueChange={({ value }) => onChangeMinutes(value, i)}
            allowNegative={false}
            thousandSeparator={false}
          />
          분
          <NumericFormat
            className="w-10 border border-gray-300"
            value={pageDuration.seconds}
            onValueChange={({ value }) => onChangeSeconds(value, i)}
            allowNegative={false}
            thousandSeparator={false}
          />
          초
        </div>
      ))}
    </>
  );
};
