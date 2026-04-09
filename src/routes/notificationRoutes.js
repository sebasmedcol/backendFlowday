import { Router } from "express";
import { listNotifications, markNotificationRead } from "../controllers/notificationController.js";

const router = Router();

router.get("/", listNotifications);
router.put("/:id/read", markNotificationRead);

export default router;
