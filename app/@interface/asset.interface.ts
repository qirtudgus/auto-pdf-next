export enum AssetKind {
  SheetMusic = "SheetMusic",
  Music = "Music",
}

export interface Asset<User = string> extends Document {
  user: User;
  kind: AssetKind;
  key: string;
  name: string;
  type: string;
}
