import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    color: { type: String, required: true, default: "#3b82f6" },
    boardId: { type: mongoose.Schema.Types.ObjectId, ref: "Board", index: true },
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", index: true }
  },
  { timestamps: true }
);

export const Tag = mongoose.model("Tag", tagSchema);
