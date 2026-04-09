import { Workspace } from "../models/Workspace.js";
import { User } from "../models/User.js";

export const listWorkspaces = async (req, res) => {
  const userId = req.user._id;
  const workspaces = await Workspace.find({
    $or: [{ owner: userId }, { "members.user": userId }]
  }).sort({ createdAt: -1 });

  return res.json(workspaces);
};

export const createWorkspace = async (req, res) => {
  const { name, description = "" } = req.body;
  if (!name) {
    return res.status(400).json({ message: "El nombre del workspace es requerido." });
  }

  const workspace = await Workspace.create({
    name,
    description,
    owner: req.user._id,
    members: [{ user: req.user._id, role: "admin" }]
  });

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { workspaces: workspace._id } });
  return res.status(201).json(workspace);
};
