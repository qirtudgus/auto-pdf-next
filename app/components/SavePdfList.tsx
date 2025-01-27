import { useState } from "react";
import { SavePdf, usePdfStore } from "../store/usePdfStore";
import { Modal } from "antd";
import { PageDurations } from "./PageDurations";

export const SavePdfList = ({
  handleSavePdf,
}: {
  handleSavePdf: (pdf: SavePdf) => void;
}) => {
  const { savePdfs, removePdf, updatePdf } = usePdfStore();

  const [updateModal, setUpdateModal] = useState<boolean>(false);
  const [selectedPdf, setSelectedPdf] = useState<SavePdf | undefined>(
    undefined
  );

  const handlePdfDelete = (pdf: SavePdf) => {
    if (confirm("정말 삭제하시겠습니까?")) {
      removePdf(pdf.id); // Zustand 스토어에서 삭제 + 로컬 스토리지 동기화
    }
  };

  const handlePdfUpdate = (pdf: SavePdf) => {
    updatePdf(pdf); // Zustand 스토어에서 수정 + 로컬 스토리지 동기화
  };

  const handlePdfUpdateModal = (pdf: SavePdf) => {
    setSelectedPdf(pdf);
    setUpdateModal(true);
  };

  return (
    <>
      <p className="text-lg font-bold text-gray-600 mt-4">저장 목록</p>
      <div className="">
        {savePdfs.map((item, index) => {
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
          handlePdfUpdate(selectedPdf as SavePdf);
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
