import { Board } from "../models/Board.js";
import { Item } from "../models/Item.js";
import { Workspace } from "../models/Workspace.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { getWorkspaceRole, requireWorkspaceRole } from "../utils/workspaceAccess.js";
import { emitToBoard, emitToUser } from "../sockets/index.js";

const canAccessBoard = async (boardId, userId, minimumRole = "viewer") => {
  const board = await Board.findById(boardId);
  if (!board) return { status: 404, message: "Board no encontrado." };
  const workspace = await Workspace.findById(board.workspaceId);
  const role = getWorkspaceRole(workspace, userId);
  if (!requireWorkspaceRole(role, minimumRole)) {
    return { status: 403, message: "Permisos insuficientes." };
  }
  return { board, workspace, role };
};

const extractMentions = (text = "") => {
  const matches = text.match(/@([a-zA-Z0-9._-]+)/g) || [];
  const values = matches.map((entry) => entry.slice(1).toLowerCase());
  return [...new Set(values)];
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listBoardItems = async (req, res) => {
  const { id: boardId } = req.params;
  const access = await canAccessBoard(boardId, req.user._id, "viewer");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const items = await Item.find({ boardId }).sort({ order: 1, createdAt: 1 });
  return res.json(items);
};

export const createItem = async (req, res) => {
  const { id: boardId } = req.params;
  const access = await canAccessBoard(boardId, req.user._id, "member");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const {
    name,
    parentId = null,
    values = {},
    assignees = [],
    tags = [],
    status = "",
    dueDate = null
  } = req.body;

  if (!name) return res.status(400).json({ message: "El nombre del item es requerido." });

  const lastItem = await Item.findOne({ boardId }).sort({ order: -1 });
  const order = lastItem ? lastItem.order + 1 : 0;

  const item = await Item.create({
    boardId,
    parentId,
    name,
    values,
    assignees,
    tags,
    status,
    dueDate,
    order
  });

  await Board.findByIdAndUpdate(boardId, { $addToSet: { items: item._id } });
  emitToBoard(boardId, "item:updated", {
    action: "created",
    itemId: item._id,
    changes: item
  });
  return res.status(201).json(item);
};

export const updateItem = async (req, res) => {
  const { id } = req.params;
  const item = await Item.findById(id);
  if (!item) return res.status(404).json({ message: "Item no encontrado." });

  const access = await canAccessBoard(item.boardId, req.user._id, "member");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const previousAssignees = item.assignees.map((entry) => entry.toString());
  const allowedFields = ["name", "values", "assignees", "tags", "status", "dueDate", "parentId", "order"];
  for (const key of allowedFields) {
    if (key in req.body) item[key] = req.body[key];
  }

  await item.save();

  if (Array.isArray(item.assignees)) {
    const newAssignees = item.assignees.map((entry) => entry.toString());
    const added = newAssignees.filter((entry) => !previousAssignees.includes(entry));
    if (added.length > 0) {
      const notifications = await Notification.insertMany(
        added.map((recipient) => ({
          recipient,
          type: "task_assigned",
          data: { itemId: item._id, boardId: item.boardId, message: `Te asignaron: ${item.name}` }
        }))
      );
      for (const notification of notifications) {
        emitToUser(notification.recipient, "notification:new", notification);
      }
    }
  }

  emitToBoard(item.boardId, "item:updated", {
    action: "updated",
    itemId: item._id,
    changes: req.body
  });

  return res.json(item);
};

export const listItemComments = async (req, res) => {
  const { id } = req.params;
  const item = await Item.findById(id).populate("comments.user", "name email avatar");
  if (!item) return res.status(404).json({ message: "Item no encontrado." });

  const access = await canAccessBoard(item.boardId, req.user._id, "viewer");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  return res.json(item.comments || []);
};

export const addItemComment = async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ message: "El comentario es requerido." });
  }

  const item = await Item.findById(id);
  if (!item) return res.status(404).json({ message: "Item no encontrado." });

  const access = await canAccessBoard(item.boardId, req.user._id, "member");
  if (!access.board) return res.status(access.status).json({ message: access.message });

  const comment = {
    user: req.user._id,
    text: text.trim(),
    createdAt: new Date()
  };
  item.comments.push(comment);
  await item.save();

  const mentionHandles = extractMentions(comment.text);
  if (mentionHandles.length > 0) {
    const mentionedUsers = await User.find({
      name: {
        $in: mentionHandles.map((entry) => new RegExp(`^${escapeRegex(entry)}$`, "i"))
      }
    }).select("_id name");

    if (mentionedUsers.length > 0) {
      const notifications = await Notification.insertMany(
        mentionedUsers
          .filter((user) => user._id.toString() !== req.user._id.toString())
          .map((user) => ({
            recipient: user._id,
            type: "mention",
            data: {
              itemId: item._id,
              boardId: item.boardId,
              message: `${req.user.name} te menciono en ${item.name}`
            }
          }))
      );

      for (const notification of notifications) {
        emitToUser(notification.recipient, "notification:new", notification);
      }
    }
  }

  const latestComment = item.comments[item.comments.length - 1];
  emitToBoard(item.boardId, "comment:added", { itemId: item._id, comment: latestComment });

  return res.status(201).json(latestComment);
};
