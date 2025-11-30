import Visit from "../models/Visit.js";

export async function trackVisit(_req, res) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const doc = await Visit.findOneAndUpdate(
      { day },
      { $inc: { count: 1 } },
      { new: true, upsert: true }
    );
    return res.json({ ok: true, day: doc.day, count: doc.count });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
