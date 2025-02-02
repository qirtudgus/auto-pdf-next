// models/User.ts
import mongoose, { Schema, Document, Model } from "mongoose";
import { User } from "./users";
import { Asset } from "./assets";
import { PageDuration } from "../@interface/sheet-music.interface";

export const SchemaObjectId = mongoose.Schema.Types.ObjectId;

interface SheetMusic extends Document {
  user: User;
  musicAsset: Asset;
  sheetMusicAsset: Asset;
  musicKey: string;
  sheetMusicKey: string;
  title: string;
  totalPage: number;
  pageDurations: PageDuration[];
}

const pageDurationSchema = new Schema<PageDuration>(
  {
    minutes: { type: Number, required: true },
    seconds: { type: Number, required: true },
  },
  { _id: false } // 배열 내의 객체에 별도의 _id 생성 방지
);

const sheetMusicSchema = new Schema<SheetMusic>(
  {
    user: { type: SchemaObjectId, ref: "User", required: true },
    musicAsset: {
      type: SchemaObjectId,
      ref: "Asset",
      required: true,
      select: false,
    },
    sheetMusicAsset: {
      type: SchemaObjectId,
      ref: "Asset",
      required: true,
      select: false,
    },
    musicKey: { type: String, required: true },
    sheetMusicKey: { type: String, required: true },
    title: { type: String, required: true },
    totalPage: { type: Number, required: true },
    pageDurations: { type: [pageDurationSchema], required: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

const SheetMusicModel: Model<SheetMusic> =
  mongoose.models.SheetMusic ||
  mongoose.model<SheetMusic>("SheetMusic", sheetMusicSchema, "sheetMusics");

export default SheetMusicModel;
