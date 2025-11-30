import bcrypt from "bcryptjs";
import { validationResult } from "express-validator";
import User from "../models/User.js";

export async function signup(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { fullName, whatsapp, password } = req.body;
    const exists = await User.findOne({ whatsapp });
    if (exists) {
      return res.status(409).json({ message: "Ce numéro WhatsApp est déjà enregistré." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, whatsapp, passwordHash });
    return res.status(201).json({ id: user._id, fullName: user.fullName, whatsapp: user.whatsapp });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { whatsapp, password } = req.body;
    const digits = String(whatsapp || "").replace(/\D+/g, "");
    const user = await User.findOne({ $or: [{ whatsapp }, { whatsapp: digits }] });
    if (!user) return res.status(401).json({ message: "Identifiants invalides" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Identifiants invalides" });
    return res.json({ id: user._id, fullName: user.fullName, whatsapp: user.whatsapp });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
