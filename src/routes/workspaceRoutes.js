import { Router } from "express";
import { createWorkspace, listWorkspaces } from "../controllers/workspaceController.js";
import { createBoard, listWorkspaceBoards } from "../controllers/boardController.js";

const router = Router();

router.get("/", listWorkspaces);
router.post("/", createWorkspace);
router.get("/:id/boards", listWorkspaceBoards);
router.post("/:id/boards", createBoard);

export default router;
