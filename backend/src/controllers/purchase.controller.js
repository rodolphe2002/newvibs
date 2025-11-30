import { body, validationResult } from "express-validator";
import crypto from "crypto";
import Order from "../models/Order.js";
import User from "../models/User.js";

const PRICING = {
  solo: 2000,
  couple: 3500,
  vip: 8000,
};

const PDF_BY_CATEGORY = {
  solo: "/img/solo.pdf",
  couple: "/img/couple.pdf",
  vip: "/img/vip.pdf",
};

export const purchaseValidators = [
  // We still accept whatsapp in body to identify the user, but we will override name/whatsapp with DB values
  body("whatsapp").trim().isLength({ min: 8 }).withMessage("WhatsApp invalide"),
  body("items").isArray({ min: 1 }).withMessage("Items requis"),
  body("items.*.category")
    .isIn(["solo", "couple", "vip"]) 
    .withMessage("Catégorie invalide"),
  body("items.*.qty")
    .isInt({ min: 1, max: 50 })
    .withMessage("Quantité invalide"),
];

export async function createPurchase(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { whatsapp, items } = req.body;
    const whatsappDigits = (whatsapp || "").toString().replace(/\D+/g, "");

    let totalQty = 0;
    let totalAmount = 0;
    const tickets = [];

    for (const it of items) {
      const { category, qty } = it;
      const unitPrice = PRICING[category];
      const pdfPath = PDF_BY_CATEGORY[category];
      if (!unitPrice || !pdfPath) {
        return res.status(400).json({ message: "Catégorie inconnue" });
      }
      totalQty += qty;
      totalAmount += unitPrice * qty;
      for (let i = 0; i < qty; i++) {
        const code = crypto.randomBytes(4).toString("hex").toUpperCase();
        tickets.push({ category, pdfPath, unitPrice, code });
      }
    }

    // Require an existing user and use their stored info
    const user = await User.findOne({
      $or: [
        { whatsapp: whatsappDigits },
        { whatsapp },
      ],
    }).lean();
    if (!user) {
      return res.status(400).json({ message: "Compte requis. Veuillez créer un compte avant l'achat." });
    }

    const order = await Order.create({
      fullName: user.fullName,
      whatsapp: whatsappDigits || user.whatsapp,
      userId: user._id,
      tickets,
      totalQty,
      totalAmount,
    });

    return res.status(201).json({
      id: order._id,
      fullName: order.fullName,
      whatsapp: order.whatsapp,
      totalQty: order.totalQty,
      totalAmount: order.totalAmount,
      tickets: order.tickets.map((t) => ({ category: t.category, pdfPath: t.pdfPath, code: t.code })),
      createdAt: order.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
