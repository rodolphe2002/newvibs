import { Router } from "express";
import { countValidators, listNotifications, listValidators, markAllRead, markReadValidators, unreadCount } from "../controllers/notifications.controller.js";

const router = Router();

router.get("/", listValidators, listNotifications);
router.get("/count", countValidators, unreadCount);
router.post("/read", markReadValidators, markAllRead);

export default router;
