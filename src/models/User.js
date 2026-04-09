import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String },
    googleId: { type: String },
    name: { type: String, required: true, trim: true },
    avatar: { type: String, default: "" },
    role: { type: String, enum: ["admin", "member", "viewer"], default: "member" },
    workspaces: [{ type: mongoose.Schema.Types.ObjectId, ref: "Workspace" }]
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
