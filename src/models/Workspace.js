import mongoose from "mongoose";

const workspaceMemberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["admin", "member", "viewer"], default: "member" }
  },
  { _id: false }
);

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    members: [workspaceMemberSchema],
    boards: [{ type: mongoose.Schema.Types.ObjectId, ref: "Board" }]
  },
  { timestamps: true }
);

export const Workspace = mongoose.model("Workspace", workspaceSchema);
