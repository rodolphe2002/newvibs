import { Router } from "express";
import { body } from "express-validator";
import { signup, login } from "../controllers/auth.controller.js";

const router = Router();

router.post(
  "/signup",
  [
    body("fullName").trim().notEmpty().withMessage("Nom requis"),
    body("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp invalide"),
    body("password").isLength({ min: 6 }).withMessage("Mot de passe trop court"),
  ],
  signup
);

export default router;

// Login route
router.post(
  "/login",
  [
    body("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp invalide"),
    body("password").isLength({ min: 6 }).withMessage("Mot de passe trop court"),
  ],
  login
);
