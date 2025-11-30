import { validationResult, query, body } from "express-validator";
import Notification from "../models/Notification.js";

export const listValidators = [
  query("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp requis"),
];

export async function listNotifications(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { whatsapp } = req.query;
    const digits = String(whatsapp || "").replace(/\D+/g, "");
    const rows = await Notification.find({ whatsapp: { $in: [whatsapp, digits] } })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(rows.map(n => ({
      id: String(n._id),
      title: n.title,
      message: n.message,
      read: n.read,
      createdAt: n.createdAt,
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export const countValidators = [
  query("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp requis"),
];

export async function unreadCount(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { whatsapp } = req.query;
    const digits = String(whatsapp || "").replace(/\D+/g, "");
    const count = await Notification.countDocuments({ whatsapp: { $in: [whatsapp, digits] }, read: false });
    return res.json({ count });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export const markReadValidators = [
  body("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp requis"),
];

export async function markAllRead(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { whatsapp } = req.body;
    const digits = String(whatsapp || "").replace(/\D+/g, "");
    await Notification.updateMany({ whatsapp: { $in: [whatsapp, digits] }, read: false }, { $set: { read: true } });
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
