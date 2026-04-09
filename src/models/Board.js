import mongoose from "mongoose";

const columnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["text", "status", "date", "person", "tags"],
      default: "text"
    },
    order: { type: Number, required: true }
  },
  { _id: true }
);

const boardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["list", "kanban"], required: true },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true
    },
    columns: [columnSchema],
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }],
    settings: {
      defaultView: { type: String, default: "list" }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

export const Board = mongoose.model("Board", boardSchema);
