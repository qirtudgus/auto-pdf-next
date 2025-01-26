import { PlayCircleFilled } from '@ant-design/icons';
import { Popover, Select, Slider, Button } from 'antd';
import { useState } from 'react';

export const PlaybackRateController = ({
  playbackRate,
  handlePlaybackRate,
}: {
  playbackRate: number;
  handlePlaybackRate: (rate: number) => void;
}) => {
  const [playbackRatePopoverOpen, setPlaybackRatePopoverOpen] = useState(false); // 재생 속도 팝오버

  return (
    <div className="">
      <Popover
        content={
          <>
            <Select
              value={playbackRate}
              options={[
                { label: 'x0.25', value: 0.25 },
                { label: 'x0.5', value: 0.5 },
                { label: 'x0.75', value: 0.75 },
                { label: 'x1', value: 1 },
                { label: 'x1.5', value: 1.5 },
                { label: 'x2', value: 2 },
              ]}
              style={{ width: 120 }}
              onChange={(e) => {
                handlePlaybackRate(e);
                setPlaybackRatePopoverOpen(false);
              }}
            />
            <Slider
              className="w-[100px]"
              value={playbackRate}
              min={0.1}
              step={0.05}
              max={2}
              onChange={handlePlaybackRate}
            />
            <Button
              type="primary"
              onClick={() => {
                setPlaybackRatePopoverOpen(false);
              }}
            >
              닫기
            </Button>
          </>
        }
        title="재생속도"
        trigger="click"
        open={playbackRatePopoverOpen}
        onOpenChange={(open) => setPlaybackRatePopoverOpen(open)}
      >
        <Button icon={<PlayCircleFilled />}>
          재생속도
          <span>x{playbackRate}</span>
        </Button>
      </Popover>
    </div>
  );
};
