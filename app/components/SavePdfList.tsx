import { useEffect, useState } from "react";
import { SAVE_PDFS, SavePdf } from "@/app/page";

export const SavePdfList = ({
  handleSavePdf,
}: {
  handleSavePdf: (pdf: SavePdf) => void;
}) => {
  const [savePdfs, setSavePdfs] = useState<SavePdf[]>([]);

  useEffect(() => {
    const savePdfs = localStorage.getItem(SAVE_PDFS);
    if (savePdfs) {
      const savePdfsArray = JSON.parse(savePdfs);
      setSavePdfs(savePdfsArray);
    }
  }, []);

  const handlePdfDelete = (pdf: SavePdf) => {
    const prevSavePdfs = localStorage.getItem(SAVE_PDFS);
    if (prevSavePdfs) {
      const prevSavePdfsArray = JSON.parse(prevSavePdfs);
      const newSavePdfsArray = prevSavePdfsArray.filter(
        (item: SavePdf) => item.title !== pdf.title
      );
      localStorage.setItem(SAVE_PDFS, JSON.stringify(newSavePdfsArray));
      setSavePdfs(newSavePdfsArray);
    }
  };

  return (
    <div className="">
      {savePdfs.map((item, index) => {
        return (
          <div
            className="flex w-full justify-between border p-2"
            onClick={() => handleSavePdf(item)}
            key={index}
          >
            <span>{item.title}</span>

            <button
              onClick={(e) => {
                e.stopPropagation();

                if (confirm("정말 삭제하시겠습니까?")) {
                  handlePdfDelete(item);
                }
              }}
            >
              삭제
            </button>
          </div>
        );
      })}
    </div>
  );
};
