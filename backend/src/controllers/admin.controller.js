import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Visit from "../models/Visit.js";
import Notification from "../models/Notification.js";

export const adminLoginValidators = [
  body("username").trim().notEmpty().withMessage("Nom d'utilisateur requis"),
  body("password").isLength({ min: 1 }).withMessage("Mot de passe requis"),
];

export async function adminLogin(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ message: "Identifiants invalides" });
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).json({ message: "Identifiants invalides" });
    return res.json({ ok: true, username: admin.username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function listUsers(_req, res) {
  try {
    const users = await User.find({}, { fullName: 1, whatsapp: 1, createdAt: 1 }).sort({ createdAt: -1 }).lean();
    return res.json(users.map((u) => ({ id: String(u._id), fullName: u.fullName, whatsapp: u.whatsapp, createdAt: u.createdAt })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function listOrders(_req, res) {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).lean();
    const lines = [];
    for (const o of orders) {
      const groups = new Map();
      for (const t of o.tickets || []) {
        const key = t.category;
        const g = groups.get(key) || { category: key, qty: 0, unitPrice: t.unitPrice };
        g.qty += 1;
        g.unitPrice = t.unitPrice;
        groups.set(key, g);
      }
      const purchased = (o.tickets || []).length > 0 && (o.tickets || []).every((t) => t.status === "achete");
      for (const g of groups.values()) {
        lines.push({
          orderId: String(o._id),
          fullName: o.fullName,
          whatsapp: o.whatsapp,
          type: g.category,
          qty: g.qty,
          price: g.unitPrice,
          createdAt: o.createdAt,
          purchased,
        });
      }
    }
    return res.json(lines);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function confirmOrder(req, res) {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Commande introuvable" });
    order.tickets = (order.tickets || []).map((t) => ({ ...t, status: "achete" }));
    await order.save();
    try {
      await Notification.create({
        whatsapp: order.whatsapp,
        title: "Achat confirmé",
        message: `Votre commande #${String(order._id).slice(-6)} a été validée. Merci pour votre achat !`,
      });
    } catch {}
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function getStats(_req, res) {
  try {
    // Aggregate tickets across all orders
    const agg = await Order.aggregate([
      { $unwind: "$tickets" },
      {
        $facet: {
          counts: [
            {
              $group: {
                _id: {
                  status: "$tickets.status",
                  category: "$tickets.category",
                },
                qty: { $sum: 1 },
                amount: { $sum: "$tickets.unitPrice" },
              },
            },
          ],
          salesByDay: [
            { $match: { "tickets.status": "achete" } },
            {
              $group: {
                _id: { day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } },
                amount: { $sum: "$tickets.unitPrice" },
              },
            },
            { $sort: { "_id.day": 1 } },
          ],
        },
      },
    ]);

    const facet = agg[0] || { counts: [], salesByDay: [] };
    const counts = facet.counts;
    const by = (status, category) =>
      counts
        .filter((r) => r._id.status === status && (category ? r._id.category === category : true))
        .reduce(
          (acc, r) => ({ qty: acc.qty + r.qty, amount: acc.amount + r.amount }),
          { qty: 0, amount: 0 }
        );

    const enCoursAll = by("en_cours");
    const acheteAll = by("achete");
    const solo = by("achete", "solo");
    const couple = by("achete", "couple");
    const vip = by("achete", "vip");

    const visitsAgg = await Visit.aggregate([
      { $group: { _id: null, total: { $sum: "$count" } } },
    ]);
    const visits = visitsAgg[0]?.total || 0;

    const series = (facet.salesByDay || []).map((r) => ({ date: r._id.day, value: r.amount }));
    const dist = {
      solo: solo.amount,
      couple: couple.amount,
      vip: vip.amount,
    };

    return res.json({
      commandes: enCoursAll.qty,
      vendus: acheteAll.qty,
      visites: visits,
      soloVendus: solo.qty,
      coupleVendus: couple.qty,
      vipVendus: vip.qty,
      montantSolo: solo.amount,
      montantCouple: couple.amount,
      montantVip: vip.amount,
      total: solo.amount + couple.amount + vip.amount,
      series,
      dist,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
