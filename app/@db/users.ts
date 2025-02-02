// models/User.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface User extends Document {
  name: string;
  email: string;
}

const userSchema = new Schema<User>(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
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

const UserModel: Model<User> =
  mongoose.models.User || mongoose.model<User>("User", userSchema, "users");

export default UserModel;
