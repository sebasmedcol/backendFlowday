import { Board } from "../models/Board.js";
import { Workspace } from "../models/Workspace.js";
import { Item } from "../models/Item.js";
import { getWorkspaceRole, requireWorkspaceRole } from "../utils/workspaceAccess.js";

const defaultColumnsByType = (type) => {
  if (type === "kanban") {
    return [
      { name: "Estado", type: "status", order: 0 },
      { name: "Responsable", type: "person", order: 1 },
      { name: "Fecha", type: "date", order: 2 }
    ];
  }
  return [
    { name: "Nombre", type: "text", order: 0 },
    { name: "Estado", type: "status", order: 1 },
    { name: "Fecha", type: "date", order: 2 }
  ];
};

export const listWorkspaceBoards = async (req, res) => {
  const { id: workspaceId } = req.params;
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return res.status(404).json({ message: "Workspace no encontrado." });

  const role = getWorkspaceRole(workspace, req.user._id);
  if (!role) return res.status(403).json({ message: "Sin acceso al workspace." });

  const boards = await Board.find({ workspaceId }).sort({ createdAt: -1 });
  return res.json(boards);
};

export const createBoard = async (req, res) => {
  const { id: workspaceId } = req.params;
  const { name, type = "list", columns } = req.body;

  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return res.status(404).json({ message: "Workspace no encontrado." });

  const role = getWorkspaceRole(workspace, req.user._id);
  if (!requireWorkspaceRole(role, "member")) {
    return res.status(403).json({ message: "Permisos insuficientes para crear board." });
  }

  const board = await Board.create({
    name: name || "Nuevo board",
    type,
    workspaceId,
    columns: Array.isArray(columns) && columns.length > 0 ? columns : defaultColumnsByType(type),
    createdBy: req.user._id,
    settings: { defaultView: type }
  });

  await Workspace.findByIdAndUpdate(workspaceId, { $addToSet: { boards: board._id } });
  return res.status(201).json(board);
};

export const getBoardDetail = async (req, res) => {
  const { id } = req.params;
  const board = await Board.findById(id);
  if (!board) return res.status(404).json({ message: "Board no encontrado." });

  const workspace = await Workspace.findById(board.workspaceId);
  const role = getWorkspaceRole(workspace, req.user._id);
  if (!role) return res.status(403).json({ message: "Sin acceso al board." });

  const items = await Item.find({ boardId: id }).sort({ order: 1, createdAt: 1 });
  return res.json({ board, items });
};

export const updateBoard = async (req, res) => {
  const { id } = req.params;
  const board = await Board.findById(id);
  if (!board) return res.status(404).json({ message: "Board no encontrado." });

  const workspace = await Workspace.findById(board.workspaceId);
  const role = getWorkspaceRole(workspace, req.user._id);
  if (!requireWorkspaceRole(role, "member")) {
    return res.status(403).json({ message: "Permisos insuficientes." });
  }

  const { name, columns, settings } = req.body;
  if (name) board.name = name;
  if (Array.isArray(columns)) board.columns = columns;
  if (settings && typeof settings === "object") {
    board.settings = { ...board.settings, ...settings };
  }

  await board.save();
  return res.json(board);
};
