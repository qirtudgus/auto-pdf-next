"use client";

// import Image from "next/image";
// import nekoPdf from "../public/neko.pdf";
// import nekoMusic from "@/assets/neko.mp3";

import { useState, useEffect, ChangeEvent, useRef } from "react";
import { useWindowSize } from "react-use";
import { Page, pdfjs, Document } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Button } from "antd";
import { MusicPlayer } from "./components/MusicPlayer";
import { PageDurations } from "./components/PageDurations";
import { SavePdfList } from "./components/SavePdfList";
import { useSession } from "next-auth/react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export const SAVE_PDFS = "savePdfs";

export interface PageDuration {
  minutes: number;
  seconds: number;
}
export interface SavePdf {
  title: string;
  pdf: string;
  music: string;
  pages: number;
  seconds: number[];
  pageDurations?: PageDuration[];
}

export default function Home() {
  const { data: session } = useSession();

  const { height } = useWindowSize();

  const [totalPage, setTotalPage] = useState<number>(1);
  const [pageNumber, setPageNumber] = useState<number>(1);

  const [pageDurations, setPageDurations] = useState<PageDuration[]>([]);

  // console.log(`pageDurations :`, pageDurations);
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
    // if (currentPdf ) return;
    setPageDurations(() => {
      const arr = Array.from({ length: numPages }, () => ({
        minutes: 0,
        seconds: 0,
      }));
      return arr;
    });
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
    const title = prompt("저장할 악보명을 입력해주세요.");

    try {
      if (
        currentMusicFile === undefined ||
        currentPdfFile === undefined ||
        title === null
      )
        return;

      const pdfUrl = await uploadFile(currentPdfFile, "sheet-music");
      const mp3Url = await uploadFile(currentMusicFile, "music");

      const saveData = {
        title: title,
        pdf: pdfUrl,
        music: mp3Url,
        pages: totalPage,
        seconds: secondsArray,
        pageDurations: pageDurations,
      };

      const prevSavePdfs = localStorage.getItem(SAVE_PDFS);
      if (prevSavePdfs) {
        const prevSavePdfsArray = JSON.parse(prevSavePdfs);
        prevSavePdfsArray.push(saveData);
        localStorage.setItem(SAVE_PDFS, JSON.stringify(prevSavePdfsArray));
      } else {
        localStorage.setItem(SAVE_PDFS, JSON.stringify([saveData]));
      }
    } catch (e) {
      console.log(`e :`, e);
    } finally {
      setCurrentPdfFile(undefined);
      setCurrentMusicFile(undefined);
    }
  };

  const handleLoadSavePdf = (pdf: SavePdf) => {
    setTotalPage(pdf.pages);
    setSecondsArray(pdf.seconds);
    setCurrentMusic(pdf.music);
    setCurrentPdf(pdf.pdf);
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

    console.log(`presignedUrl :`, presignedUrl);
    try {
      await fetch(presignedUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
          "Allow-Control-Allow-Origin": "*",
        },
      });

      console.log("File uploaded successfully!");

      return objectUrl;
    } catch (e) {
      console.log(`e :`, e);
    }
  };

  return (
    <div className="flex">
      <div className="flex">
        <div ref={containerRef}>
          {currentPdf ? (
            <Document file={currentPdf} onLoadSuccess={onPdfLoadSuccess}>
              <Page pageNumber={pageNumber} height={height} />
            </Document>
          ) : (
            <div className="border p-4">
              <p>PDF 파일을 선택하기</p>
              <input
                type="file"
                accept="application/pdf"
                onChange={handlePdfFileChange}
              />
            </div>
          )}
        </div>
        <div>
          {session?.user?.name && <p>{session?.user?.name}님 안녕하세요</p>}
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
          {currentMusic ? (
            <MusicPlayer
              url={currentMusic}
              handleProgressCallback={handleMusicProgress} // 음악 재생 위치 확인
            />
          ) : (
            <div className="border p-4">
              <p>음악을 선택해주세요</p>
              <input
                type="file"
                accept="audio/*"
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
            </div>
          )}

          <button
            onClick={handleSave}
            className="w-full border p-3 hover:bg-gray-200"
          >
            저장하기
          </button>
          <SavePdfList handleSavePdf={handleLoadSavePdf} />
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
