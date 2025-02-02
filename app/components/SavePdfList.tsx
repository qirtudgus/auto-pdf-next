import { useState } from "react";
import { Modal } from "antd";
import { PageDurations } from "./PageDurations";
import { usePdf } from "../@hooks/usePdf";
import { useSession } from "next-auth/react";
import { SheetMusic } from "../@interface/sheet-music.interface";

export const SheetMusicList = ({
  handleSavePdf,
}: {
  handleSavePdf: (pdf: SheetMusic) => void;
}) => {
  const { data } = useSession();

  const { data: pdf } = usePdf(data?.user?.id as string);

  const [updateModal, setUpdateModal] = useState<boolean>(false);
  const [selectedPdf, setSelectedPdf] = useState<SheetMusic | undefined>(
    undefined
  );

  const handlePdfDelete = async (pdf: SheetMusic) => {
    if (confirm("정말 삭제하시겠습니까?")) {
      await fetch(`/api/sheet-music/${pdf.id}`, {
        method: "DELETE",
      });
    }
  };

  const handlePdfUpdate = async (pdf: SheetMusic) => {
    await fetch("/api/sheet-music", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(pdf),
    });
  };

  const handlePdfUpdateModal = (pdf: SheetMusic) => {
    setSelectedPdf(pdf);
    setUpdateModal(true);
  };

  return (
    <>
      <p className="text-lg font-bold text-gray-600 mt-4">저장 목록</p>
      <div className="">
        {pdf?.map((item, index) => {
          return (
            <div
              className="flex w-full justify-between border p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSavePdf(item)}
              key={item.id}
            >
              <div>
                <span className="mr-1">{index + 1}.</span>
                <span>{item.title}</span>
              </div>
              <div className="flex gap-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePdfUpdateModal(item);
                  }}
                >
                  수정
                </button>
                <button
                  className="text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();

                    handlePdfDelete(item);
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <Modal
        title={`${selectedPdf?.title} 수정하기`}
        centered
        animation={false}
        open={updateModal}
        onOk={() => {
          setUpdateModal(false);
          handlePdfUpdate(selectedPdf as SheetMusic);
        }}
        onCancel={() => setUpdateModal(false)}
      >
        <input
          type="text"
          value={selectedPdf?.title}
          onChange={(e) => {
            setSelectedPdf((prev) => {
              if (!prev) return prev;
              return { ...prev, title: e.target.value };
            });
          }}
        />

        <PageDurations
          pageDurations={selectedPdf?.pageDurations ?? []}
          onChangeMinutes={(value, index) => {
            setSelectedPdf((prev) => {
              if (!prev) return prev;
              const arr = [...prev.pageDurations];
              arr[index].minutes = Number(value);
              return { ...prev, pageDurations: arr };
            });
          }}
          onChangeSeconds={(value, index) => {
            setSelectedPdf((prev) => {
              if (!prev) return prev;
              const arr = [...prev.pageDurations];
              arr[index].seconds = Number(value);
              return { ...prev, pageDurations: arr };
            });
          }}
        />
      </Modal>
    </>
  );
};
