// store/usePdfStore.ts
import { create } from "zustand";

const SAVE_PDFS = "SAVE_PDFS";

export interface PageDuration {
  minutes: number;
  seconds: number;
}
export interface SavePdf {
  id: string;
  title: string;
  pages: number;
  pageDurations: PageDuration[];
  //   pdf?: string;
  //   music?: string;
  //   seconds: number[];
}

interface PdfStore {
  savePdfs: SavePdf[];
  setSavePdfs: (pdfs: SavePdf[]) => void;
  addPdf: (pdf: SavePdf) => void;
  removePdf: (title: string) => void;
  updatePdf: (pdf: SavePdf) => void;
}

// 로컬 스토리지에서 데이터를 불러오는 함수
const loadPdfsFromLocalStorage = (): SavePdf[] => {
  const savedPdfs = localStorage.getItem(SAVE_PDFS);
  return savedPdfs ? JSON.parse(savedPdfs) : [];
};

// Zustand 스토어 생성
export const usePdfStore = create<PdfStore>((set) => ({
  // 초기 상태: 로컬 스토리지에서 불러오기
  savePdfs: loadPdfsFromLocalStorage(),

  // Zustand 상태 업데이트 + 로컬 스토리지 동기화
  setSavePdfs: (pdfs) => {
    set({ savePdfs: pdfs });
    localStorage.setItem(SAVE_PDFS, JSON.stringify(pdfs));
  },

  // PDF 추가 + 로컬 스토리지 동기화
  addPdf: (pdf) => {
    set((state) => {
      const newSavePdfs = [...state.savePdfs, pdf];
      localStorage.setItem(SAVE_PDFS, JSON.stringify(newSavePdfs));
      return { savePdfs: newSavePdfs };
    });
  },

  // PDF 삭제 + 로컬 스토리지 동기화
  removePdf: (title) => {
    set((state) => {
      const newSavePdfs = state.savePdfs.filter((item) => item.title !== title);
      localStorage.setItem(SAVE_PDFS, JSON.stringify(newSavePdfs));
      return { savePdfs: newSavePdfs };
    });
  },

  // PDF 수정
  updatePdf: (pdf) => {
    set((state) => {
      const newSavePdfs = state.savePdfs.map((item) =>
        item.id === pdf.id ? pdf : item
      );
      localStorage.setItem(SAVE_PDFS, JSON.stringify(newSavePdfs));
      return { savePdfs: newSavePdfs };
    });
  },
}));
