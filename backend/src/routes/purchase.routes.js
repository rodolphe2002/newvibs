import { Router } from "express";
import { createPurchase, purchaseValidators } from "../controllers/purchase.controller.js";

const router = Router();

router.post("/", purchaseValidators, createPurchase);

export default router;
