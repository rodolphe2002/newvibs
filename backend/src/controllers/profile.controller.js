import User from "../models/User.js";
import Order from "../models/Order.js";

export async function getProfile(req, res) {
  try {
    const raw = (req.query.whatsapp || req.headers["x-whatsapp"])?.toString() || "";
    const digits = raw.replace(/\D+/g, "");
    if (!digits) return res.status(400).json({ message: "WhatsApp requis" });

    const user = await User.findOne({ whatsapp: raw }).lean() || await User.findOne({ whatsapp: digits }).lean();

    const orClauses = [{ whatsapp: { $in: [raw, digits] } }];
    if (user?._id) orClauses.push({ userId: user._id });

    const orders = await Order.find({
      $or: orClauses,
    })
      .sort({ createdAt: -1 })
      .lean();

    const tickets = [];
    for (const o of orders) {
      for (const t of o.tickets || []) {
        tickets.push({
          orderId: String(o._id),
          category: t.category,
          pdfPath: t.pdfPath,
          code: t.code,
          status: t.status,
          unitPrice: t.unitPrice,
          createdAt: o.createdAt,
        });
      }
    }

    if (!user && orders.length === 0) {
      return res.status(404).json({ message: "Aucune donnée trouvée" });
    }

    const baseUser = user || (orders[0]
      ? {
          _id: orders[0].userId || orders[0]._id,
          fullName: orders[0].fullName,
          whatsapp: orders[0].whatsapp,
          createdAt: orders[0].createdAt,
        }
      : null);

    return res.json({
      user: baseUser
        ? { id: String(baseUser._id), fullName: baseUser.fullName, whatsapp: baseUser.whatsapp, createdAt: baseUser.createdAt }
        : null,
      tickets,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
