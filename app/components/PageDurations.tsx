import { PageDuration } from "../@interface/sheet-music.interface";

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
        return (
          <div key={i} className="mb-2 flex items-center gap-x-1">
            <input
              className="w-10 border"
              type="number"
              value={pageDuration.minutes}
              onChange={(e) => onChangeMinutes(e.target.value, i)}
            />
            분
            <input
              className="w-10 border"
              type="number"
              value={pageDuration.seconds}
              onChange={(e) => onChangeSeconds(e.target.value, i)}
            />
            초까지
            <p>
              <span className="text-[18px] font-bold text-blue-500">
                {i + 1}
              </span>
              페이지
            </p>
          </div>
        );
      })}
    </>
  );
};
