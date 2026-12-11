const router = require("express").Router();
const Dress = require("../models/Dress");
const Booking = require("../models/Booking");
const { protect, adminOnly } = require("../middleware/auth");

const activeOverlap = (dressId, start, end) => ({
  dress: dressId,
  status: { $in: ["pending", "confirmed"] },
  $or: [
    { status: "confirmed" },
    { status: "pending", holdExpiresAt: { $gt: new Date() } }
  ],
  startDate: { $lte: end },
  returnDate: { $gte: start }
});

router.get("/", async (req, res) => {
  try {
    const query = {};
    if (req.query.category && req.query.category !== "All") query.category = req.query.category;
    if (req.query.search) query.name = { $regex: req.query.search, $options: "i" };
    if (req.query.available === "true") query.available = true;
    const sort = req.query.sort === "price-low" ? { price: 1 } :
      req.query.sort === "price-high" ? { price: -1 } :
      req.query.sort === "newest" ? { createdAt: -1 } : { featured: -1, createdAt: -1 };
    res.json(await Dress.find(query).sort(sort));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/:id/availability", async (req, res) => {
  try {
    const { startDate, returnDate } = req.query;
    const start = new Date(startDate), end = new Date(returnDate);
    if (!startDate || !returnDate || isNaN(start) || isNaN(end) || end < start) {
      return res.status(400).json({ message: "Valid start and return dates are required." });
    }
    const dress = await Dress.findById(req.params.id);
    if (!dress) return res.status(404).json({ message: "Dress not found" });
    const conflicts = await Booking.countDocuments(activeOverlap(req.params.id, start, end));
    res.json({ available: dress.available && conflicts < dress.stock });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.get("/:id", async (req, res) => {
  try {
    const dress = await Dress.findById(req.params.id);
    if (!dress) return res.status(404).json({ message: "Dress not found" });
    res.json(dress);
  } catch (e) { res.status(400).json({ message: "Invalid dress id" }); }
});
router.post("/", protect, adminOnly, async (req, res) => {
  try { const dress = await Dress.create(req.body); res.status(201).json(dress); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const dress = await Dress.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!dress) return res.status(404).json({ message: "Dress not found" });
    res.json(dress);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const active = await Booking.countDocuments({
      dress: req.params.id,
      status: { $in: ["pending", "confirmed"] },
      $or: [{ status: "confirmed" }, { status: "pending", holdExpiresAt: { $gt: new Date() } }],
      returnDate: { $gte: new Date() }
    });
    if (active) return res.status(409).json({ message: "This dress has active rentals and cannot be deleted." });
    await Dress.findByIdAndDelete(req.params.id);
    res.json({ message: "Dress deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
module.exports = router;
