import { Router } from "express";
import { addItemComment, listItemComments, updateItem } from "../controllers/itemController.js";

const router = Router();

router.put("/:id", updateItem);
router.get("/:id/comments", listItemComments);
router.post("/:id/comments", addItemComment);

export default router;
