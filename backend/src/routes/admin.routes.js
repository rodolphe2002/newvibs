import { Router } from "express";
import { adminLogin, adminLoginValidators, listUsers, listOrders, confirmOrder, getStats } from "../controllers/admin.controller.js";

const router = Router();

router.post("/login", adminLoginValidators, adminLogin);
router.get("/users", listUsers);
router.get("/orders", listOrders);
router.post("/orders/:id/confirm", confirmOrder);
router.get("/stats", getStats);

export default router;
