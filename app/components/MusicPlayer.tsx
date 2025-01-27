import { SettingFilled } from "@ant-design/icons";
import { CheckboxChangeEvent, Popover } from "antd";
import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import { SourceProps } from "react-player/base";
import { LoopDuration } from "./LoopDuration";
import { PlaybackRateController } from "./PlaybackRateController";

export const MusicPlayer = ({
  url,
  handleProgressCallback,
}: {
  url: string | string[] | SourceProps[] | MediaStream | undefined;
  handleProgressCallback: (state: { playedSeconds: number }) => void;
}) => {
  const playerRef = useRef<ReactPlayer>(null);
  const [playing, setPlaying] = useState<boolean>(false);
  const [settingsPopoverOpen, setSettingsPopoverOpen] = useState(false); // 재생 속도 팝오버

  const [startMinute, setStartMinute] = useState(0); // 반복 시작 지점 (분)
  const [startSecond, setStartSecond] = useState(0); // 반복 시작 지점 (초)
  const [endMinute, setEndMinute] = useState(0); // 반복 종료 지점 (분)
  const [endSecond, setEndSecond] = useState(0); // 반복 종료 지점 (초)

  const [start, setStart] = useState(0); // 반복 시작 지점 (초)
  const [end, setEnd] = useState(0); // 반복 종료 지점 (초)
  const [loop, setLoop] = useState(false); // 루프 활성화 여부

  // const [playbackRatePopoverOpen, setPlaybackRatePopoverOpen] = useState(false); // 재생 속도 팝오버
  const [playbackRate, setPlaybackRate] = useState<number>(1); // 재생 속도

  const handleProgress = (state: { playedSeconds: number }) => {
    handleProgressCallback(state); // 부모 컴포넌트로 현재 재생 위치 전달

    if (loop && state.playedSeconds >= end) {
      playerRef.current?.seekTo(start, "seconds"); // 시작 지점으로 이동
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 스페이스바(code: "Space") 감지
      if (e.code === "Space") {
        e.preventDefault();
        // 브라우저에서 스페이스바 누를 때 스크롤이 생길 수 있으므로 방지
        setPlaying((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handlePlaybackRate = (rate: number) => {
    setPlaybackRate(rate);
  };

  const handleLoop = (event: CheckboxChangeEvent) => {
    if (event.target.checked) {
      const start = startMinute * 60 + startSecond;
      const end = endMinute * 60 + endSecond;
      console.log(`start :`, start);
      console.log(`end :`, end);

      const duration = playerRef.current?.getDuration() ?? 0;

      if (start >= end) {
        alert("시작 지점이 종료 지점보다 클 수 없습니다.");
        return;
      }

      if (end >= duration) {
        alert(`종료 지점이 노래 길이보다 클 수 없습니다.`);
        return;
      }

      playerRef.current?.seekTo(start, "seconds"); // 시작 지점으로 이동
      setStart(start);
      setEnd(end);
      setPlaying(true);
      setLoop(event.target.checked);
    } else {
      setLoop(event.target.checked);
      setPlaying(false);
    }
  };

  return (
    <div className="flex justify-between  w-screen">
      <ReactPlayer
        ref={playerRef}
        url={url}
        playing={playing}
        playbackRate={playbackRate} // 재생 속도 설정
        controls={true}
        onProgress={handleProgress} // 현재 위치 추적
        loop={false} // ReactPlayer의 기본 루프는 비활성화
        height={32}
        width={"80vw"}
        progressInterval={50}
        config={{
          file: {
            attributes: {
              controls: true,
              controlsList:
                "nofullscreen nodownload noremoteplayback noplaybackrate",
            },
          },
        }}
      />

      <Popover
        title="설정"
        trigger="click"
        open={settingsPopoverOpen}
        onOpenChange={(open) => setSettingsPopoverOpen(open)}
        content={
          <div>
            <PlaybackRateController
              playbackRate={playbackRate}
              handlePlaybackRate={handlePlaybackRate}
            />

            <LoopDuration
              loop={loop}
              startMinute={startMinute}
              startSecond={startSecond}
              endMinute={endMinute}
              endSecond={endSecond}
              setStartMinute={setStartMinute}
              setStartSecond={setStartSecond}
              setEndMinute={setEndMinute}
              setEndSecond={setEndSecond}
              handleLoop={handleLoop}
            />
          </div>
        }
      >
        <button className="p-1 hover:bg-gray-400 rounded-lg  flex items-center justify-center">
          <SettingFilled className="text-[24px] text-white" />
        </button>
      </Popover>
      {/* <PlaybackRateController
        playbackRate={playbackRate}
        handlePlaybackRate={handlePlaybackRate}
      />

      <LoopDuration
        loop={loop}
        startMinute={startMinute}
        startSecond={startSecond}
        endMinute={endMinute}
        endSecond={endSecond}
        setStartMinute={setStartMinute}
        setStartSecond={setStartSecond}
        setEndMinute={setEndMinute}
        setEndSecond={setEndSecond}
        handleLoop={handleLoop}
      /> */}
    </div>
  );
};
