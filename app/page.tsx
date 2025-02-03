"use client";

import { useState, useEffect, ChangeEvent, useRef } from "react";
import { useWindowSize } from "react-use";
import { Page, pdfjs, Document } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Button, Popover, Slider } from "antd";
import { MusicPlayer } from "./components/MusicPlayer";
import { PageDurations } from "./components/PageDurations";
import { SheetMusicList } from "./components/SavePdfList";
import { useSession } from "next-auth/react";
import { SettingFilled } from "@ant-design/icons";
import { PageDuration, SheetMusic } from "./@interface/sheet-music.interface";
import { AssetKind } from "./@interface/asset.interface";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export const SAVE_PDFS = "savePdfs";

export default function Home() {
  const { data: session } = useSession();

  const { height } = useWindowSize();

  const [totalPage, setTotalPage] = useState<number>(1);
  const [pageNumber, setPageNumber] = useState<number>(1);

  const [pageDurations, setPageDurations] = useState<PageDuration[]>([]);

  const [secondsArray, setSecondsArray] = useState<number[]>([]);
  const [currentPdf, setCurrentPdf] = useState<string | undefined>(undefined);
  const [currentPdfFile, setCurrentPdfFile] = useState<File | undefined>(
    undefined
  );
  const [currentMusic, setCurrentMusic] = useState<string | undefined>(
    undefined
  );
  const [currentMusicFile, setCurrentMusicFile] = useState<File | undefined>(
    undefined
  );

  const [currentSecond, setCurrentSecond] = useState<number>(0);

  const onNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, totalPage));
  };

  const onPrevPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  function onPdfLoadSuccess({ numPages }: { numPages: number }): void {
    setTotalPage(numPages);

    //TODO 이미 불러온게있으면 무시하여 secondsArray를 유지해야함
    // if (currentPdf) return;
    //!TODO 디비에서 불러오면 듀레이션이 다시 0으로 초기화되는 버그가 있음
    // setPageDurations(() => {
    //   const arr = Array.from({ length: numPages }, () => ({
    //     minutes: 0,
    //     seconds: 0,
    //   }));
    //   return arr;
    // });
  }

  // currentSecond가 바뀔 때마다 seconds 배열을 통해 적절한 페이지로 이동
  useEffect(() => {
    const index = secondsArray.findIndex((time) => currentSecond < time);

    // 구간을 찾았다면 index+1 페이지, 못 찾으면 마지막 페이지
    if (index !== -1) {
      setPageNumber(index + 1);
    }
  }, [currentSecond]);

  useEffect(() => {
    // pageDurations을 순회하면서 minutes는 초로, seconds는 초로 변환 후 합산하여 순서대로 secondsArray에 저장하기
    const newSecondsArray = pageDurations.map((duration) => {
      let seconds = 0;
      seconds += duration.minutes * 60;
      seconds += duration.seconds;
      return seconds;
    });

    setSecondsArray(newSecondsArray);
  }, [pageDurations]);

  const handleMusicProgress = ({
    playedSeconds,
  }: {
    playedSeconds: number;
  }) => {
    setCurrentSecond(playedSeconds); // 초 단위로 반올림
  };

  const handleSave = async () => {
    if (!session) {
      alert("로그인이 필요합니다.");
      return;
    }

    const title = prompt("저장할 악보명을 입력해주세요.");

    try {
      if (
        currentMusicFile === undefined ||
        currentPdfFile === undefined ||
        title === null
      )
        return;

      const pdfUrlWithAsset = await uploadFile(currentPdfFile, "sheet-music");
      const mp3UrlWithAsset = await uploadFile(currentMusicFile, "music");

      const dto = {
        user: session?.user?.id,
        title: title,
        musicAsset: mp3UrlWithAsset?.asset,
        sheetMusicAsset: pdfUrlWithAsset?.asset,
        musicKey: mp3UrlWithAsset?.objectUrl,
        sheetMusicKey: pdfUrlWithAsset?.objectUrl,
        totalPage: totalPage,
        pageDurations: pageDurations,
      };

      const res = await fetch("/api/sheet-music", {
        method: "POST",
        body: JSON.stringify(dto),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      console.log(`save data :`, data);

      // const saveData: SavePdf = {
      //   id: v4(),
      //   title: title,
      //   // pdf: pdfUrl,
      //   // music: mp3Url,
      //   pages: totalPage,
      //   // seconds: secondsArray,
      //   pageDurations: pageDurations,
      // };

      // addPdf(saveData);
    } catch (e) {
      console.log(`e :`, e);
    } finally {
      setCurrentPdfFile(undefined);
      setCurrentMusicFile(undefined);
    }
  };

  const handleLoadSavePdf = (pdf: SheetMusic) => {
    console.log(`pdf :`, pdf);

    setTotalPage(pdf.pages);
    // setSecondsArray(pdf.seconds);
    setCurrentMusic(pdf.musicKey);
    setCurrentPdf(pdf.sheetMusicKey);
    setPageDurations(pdf.pageDurations || []);
  };

  const handlePdfFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;

      // 현재 PDF도 바꿔서 바로 보이게
      setCurrentPdf(base64String);
      setCurrentPdfFile(file);
    };

    // 파일을 Base64로 읽음
    reader.readAsDataURL(file);
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState<boolean>(false);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    containerRef.current.requestFullscreen?.();
    setFullscreen(true);
  };

  useEffect(() => {
    //F키 누르면 전체화면으로
    const handleKeyDown = (e: KeyboardEvent) => {
      // 스페이스바(code: "Space") 감지
      if (e.code === "Escape") {
        e.preventDefault();
        if (fullscreen) {
          setFullscreen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const uploadFile = async (file: File, type: "music" | "sheet-music") => {
    const res = await fetch(
      `api/s3-presigned-url?file=${file.name}&type=${type}&email=${session?.user?.email}`
    );
    const { presignedUrl, objectUrl } = await res.json();

    try {
      await fetch(presignedUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
          "Allow-Control-Allow-Origin": "*",
        },
      });

      const assetRes = await fetch(`api/asset`, {
        method: "POST",
        body: JSON.stringify({
          userId: session?.user?.id,
          kind: type === "music" ? AssetKind.Music : AssetKind.SheetMusic,
          key: objectUrl,
          name: file.name,
          type: file.type,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const asset = await assetRes.json();

      return { objectUrl, asset };
    } catch (e) {
      console.log(`e :`, e);
    }
  };

  const [pdfHeight, setPdfHeight] = useState(() => {
    return height - 48;
  });

  const [widthPopoverOpen, setWidthPopoverOpen] = useState(false);

  return (
    <div className="flex">
      <Popover
        title="사이즈"
        trigger="click"
        open={widthPopoverOpen}
        onOpenChange={(open) => setWidthPopoverOpen(open)}
        content={
          <div>
            <Slider
              min={100}
              max={9000}
              step={1}
              defaultValue={pdfHeight}
              onChange={(value) => setPdfHeight(value)}
            />
          </div>
        }
      >
        <button className="fixed z-20 top-4 left-4 p-1 bg-black hover:bg-gray-400  rounded-lg  flex items-center justify-center">
          <SettingFilled className="text-[24px] !text-white" />
        </button>
      </Popover>

      <div className="flex">
        <div ref={containerRef}>
          {currentPdf ? (
            <Document file={currentPdf} onLoadSuccess={onPdfLoadSuccess}>
              <Page pageNumber={pageNumber} height={pdfHeight} />
            </Document>
          ) : (
            <div
              className=" relative flex items-center flex-col justify-center "
              style={{
                width: pdfHeight / 1.414, // A4 비율로 width 설정
                height: pdfHeight,
              }}
            >
              <input
                id="pdf-select"
                type="file"
                accept="application/pdf"
                onChange={handlePdfFileChange}
              />

              <label
                htmlFor="pdf-select"
                className="
                group
                flex
                items-center
                justify-center
              bg-gray-100
              hover:bg-gray-200
              absolute bottom-0 right-0
              inset-0
              cursor-pointer"
              >
                <p className="text-3xl font-bold group-hover:underline">
                  이곳을 눌러 PDF를 선택해주세요!
                </p>
              </label>
            </div>
          )}
        </div>
        <div>
          {session?.user?.name && <p>{session?.user?.name}</p>}
          <div className="flex gap-x-2">
            <p>
              Page {pageNumber} of {totalPage}
            </p>
            <button onClick={onPrevPage}>{`⬅️`}</button>
            <button onClick={onNextPage}>{`➡️`}</button>
          </div>

          <PageDurations
            pageDurations={pageDurations}
            onChangeMinutes={(value, index) => {
              setPageDurations((prev) => {
                const arr = [...prev];
                arr[index].minutes = Number(value);
                return arr;
              });
            }}
            onChangeSeconds={(value, index) => {
              setPageDurations((prev) => {
                const arr = [...prev];
                arr[index].seconds = Number(value);
                return arr;
              });
            }}
          />
          <div
            className="h-[48px] z-10 fixed left-0 bottom-0 w-full bg-gray-500 text-white hover:bg-gray-600
            px-2
            flex items-center
            justify-between
            group
            "
          >
            {currentMusic ? (
              <MusicPlayer
                url={currentMusic}
                handleProgressCallback={handleMusicProgress} // 음악 재생 위치 확인
              />
            ) : (
              <div className="">
                <input
                  id="music-select"
                  type="file"
                  accept="audio/*"
                  className="fixed left-[9999px]"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    const reader = new FileReader();
                    reader.onload = () => {
                      const base64String = reader.result as string;
                      setCurrentMusic(base64String);
                      setCurrentMusicFile(file);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
                <label
                  htmlFor="music-select"
                  className="
                  group-hover:underline
                  w-full h-full cursor-pointer absolute inset-0 flex items-center justify-center"
                >
                  <p className="text-xl font-bold">음악을 선택해주세요!</p>
                </label>
              </div>
            )}
          </div>

          <button
            onClick={handleSave}
            className=" w-full border p-3 hover:bg-gray-200"
          >
            저장하기
          </button>
          <SheetMusicList handleSavePdf={handleLoadSavePdf} />
          <Button onClick={toggleFullscreen}>전체화면</Button>
        </div>
      </div>

      {/* <input
        type="file"
        accept="audio/*"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          await uploadFile(file, "music");
        }}
      />
      <input
        type="file"
        accept="application/pdf"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          await uploadFile(file, "sheet-music");
        }}
      /> */}
    </div>
  );
}
