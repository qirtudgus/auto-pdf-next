// models/User.ts
import mongoose, { Schema, Document, Model } from "mongoose";
import { User } from "./users";

export const SchemaObjectId = mongoose.Schema.Types.ObjectId;

enum AssetKind {
  SheetMusic = "SheetMusic",
  Music = "Music",
}

export interface Asset extends Document {
  user: User;
  kind: AssetKind;
  key: string;
  name: string;
  type: string;
}

const assetSchema = new Schema<Asset>(
  {
    user: { type: SchemaObjectId, ref: "User", required: true },
    kind: { type: String, required: true },
    key: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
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

const AssetModel: Model<Asset> =
  mongoose.models.asset || mongoose.model<Asset>("Asset", assetSchema);

export default AssetModel;
