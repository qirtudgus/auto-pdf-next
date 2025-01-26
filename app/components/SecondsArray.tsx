import { TextField } from './TextField';

export const SecondsArray = ({
  totalPage,
  secondsArray,
  onChange,
}: {
  totalPage: number;
  secondsArray: number[];
  onChange: (value: string, index: number) => void;
}) => {
  return (
    <>
      {' '}
      {Array.from({ length: totalPage }, (_, i) => (
        <div key={i} className="mb-2 flex gap-x-1">
          <span>{i + 1}Page</span>
          <TextField
            className="w-10 border"
            value={secondsArray[i]}
            onChange={(e) => {
              const value = e.target.value;
              onChange(value, i);
            }}
          />
          분
          <TextField
            className="w-10 border"
            value={secondsArray[i]}
            onChange={(e) => {
              const value = e.target.value;
              onChange(value, i);
            }}
          />
          초
        </div>
      ))}
    </>
  );
};
