import { Checkbox, CheckboxChangeEvent } from 'antd';
import { PatternFormat } from 'react-number-format';

export const LoopDuration = ({
  loop,
  startMinute,
  startSecond,
  endMinute,
  endSecond,
  handleLoop,
  setStartMinute,
  setStartSecond,
  setEndMinute,
  setEndSecond,
}: {
  loop: boolean;
  startMinute: number;
  startSecond: number;
  endMinute: number;
  endSecond: number;
  handleLoop: (event: CheckboxChangeEvent) => void;
  setStartMinute: (value: number) => void;
  setStartSecond: (value: number) => void;
  setEndMinute: (value: number) => void;
  setEndSecond: (value: number) => void;
}) => {
  return (
    <>
      <div className="text-[12px]">
        <div className="flex items-center">
          <Checkbox
            checked={loop}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              return;
            }}
            onChange={handleLoop}
          >
            구간반복
          </Checkbox>
          <div className="flex items-center">
            <PatternFormat
              disabled={loop}
              className="w-8 rounded border text-center disabled:opacity-50"
              format="##"
              value={startMinute}
              onValueChange={({ floatValue }) => {
                console.log(`floatValue :`, floatValue);
                if (floatValue) {
                  setStartMinute(floatValue);
                }
              }}
            />
            <span>분</span>
            <PatternFormat
              disabled={loop}
              className="w-8 rounded border text-center disabled:opacity-50"
              format="##"
              value={startSecond}
              onValueChange={({ floatValue }) => {
                if (floatValue) {
                  //60을 넘으면 59로 고정
                  if (floatValue >= 60) {
                    setStartSecond(59);
                  } else {
                    setStartSecond(floatValue);
                  }
                }
              }}
            />
            <span>초</span>
          </div>
          <span className="px-2">~</span>
          <div className="flex items-center">
            <PatternFormat
              disabled={loop}
              className="w-8 rounded border text-center disabled:opacity-50"
              format="##"
              value={endMinute}
              onValueChange={({ floatValue }) => {
                if (floatValue) {
                  setEndMinute(floatValue);
                }
              }}
            />
            <span>분</span>
            <PatternFormat
              disabled={loop}
              className="w-8 rounded border text-center disabled:opacity-50"
              format="##"
              value={endSecond}
              onValueChange={({ floatValue }) => {
                if (floatValue) {
                  //60을 넘으면 59로 고정
                  if (floatValue >= 60) {
                    setEndSecond(59);
                  } else {
                    setEndSecond(floatValue);
                  }
                }
              }}
            />
            <span>초</span>
          </div>
        </div>
      </div>
    </>
  );
};
