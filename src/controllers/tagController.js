import { Tag } from "../models/Tag.js";
import { Board } from "../models/Board.js";
import { Workspace } from "../models/Workspace.js";
import { getWorkspaceRole, requireWorkspaceRole } from "../utils/workspaceAccess.js";

const getBoardWithRole = async (boardId, userId, minimumRole = "viewer") => {
  const board = await Board.findById(boardId);
  if (!board) return { status: 404, message: "Board no encontrado." };
  const workspace = await Workspace.findById(board.workspaceId);
  const role = getWorkspaceRole(workspace, userId);
  if (!requireWorkspaceRole(role, minimumRole)) {
    return { status: 403, message: "Permisos insuficientes." };
  }
  return { board };
};

export const listBoardTags = async (req, res) => {
  const { id: boardId } = req.params;
  const access = await getBoardWithRole(boardId, req.user._id, "viewer");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const tags = await Tag.find({ boardId }).sort({ createdAt: -1 });
  return res.json(tags);
};

export const createBoardTag = async (req, res) => {
  const { id: boardId } = req.params;
  const access = await getBoardWithRole(boardId, req.user._id, "member");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const { name, color = "#3b82f6" } = req.body;
  if (!name) return res.status(400).json({ message: "El nombre del tag es requerido." });

  const tag = await Tag.create({
    name,
    color,
    boardId: access.board._id,
    workspaceId: access.board.workspaceId
  });
  return res.status(201).json(tag);
};
