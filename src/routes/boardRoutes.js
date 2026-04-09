import { Router } from "express";
import { getBoardDetail, updateBoard } from "../controllers/boardController.js";
import { createItem, listBoardItems } from "../controllers/itemController.js";
import { createBoardTag, listBoardTags } from "../controllers/tagController.js";

const router = Router();

router.get("/:id", getBoardDetail);
router.put("/:id", updateBoard);
router.get("/:id/items", listBoardItems);
router.post("/:id/items", createItem);
router.get("/:id/tags", listBoardTags);
router.post("/:id/tags", createBoardTag);

export default router;
