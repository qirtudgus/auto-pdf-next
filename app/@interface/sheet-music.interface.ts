export interface SheetMusic extends Document {
  id: string;
  user: string;
  sheetMusicKey: string;
  sheetMusicAsset: string;
  musicKey: string;
  musicAsset: string;
  title: string;
  pages: number;
  pageDurations: PageDuration[];
}

export interface PageDuration {
  minutes: number;
  seconds: number;
}
