import mongoose from "mongoose";

const itemCommentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    boardId: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true, index: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Item", default: null },
    name: { type: String, required: true, trim: true },
    values: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
    assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }],
    status: { type: String, default: "" },
    dueDate: { type: Date, default: null },
    comments: [itemCommentSchema],
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Item = mongoose.model("Item", itemSchema);
