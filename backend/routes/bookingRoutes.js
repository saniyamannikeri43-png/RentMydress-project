const router = require("express").Router();
const Booking = require("../models/Booking");
const Dress = require("../models/Dress");
const { protect, adminOnly } = require("../middleware/auth");
router.use(protect);

router.post("/", async (req, res) => {
  try {
    const { dressId, startDate, returnDate, size, color } = req.body;
    const start = new Date(startDate), end = new Date(returnDate);
    if (!dressId || !startDate || !returnDate || isNaN(start) || isNaN(end) ||
        start < new Date(new Date().toDateString()) || end < start) {
      return res.status(400).json({ message: "Please choose valid rental dates." });
    }
    const dress = await Dress.findById(dressId);
    if (!dress || !dress.available || dress.stock < 1) {
      return res.status(404).json({ message: "This dress is currently unavailable." });
    }
    const conflicts = await Booking.countDocuments({
      dress: dressId,
      status: { $in: ["pending", "confirmed"] },
      $or: [{ status: "confirmed" }, { status: "pending", holdExpiresAt: { $gt: new Date() } }],
      startDate: { $lte: end },
      returnDate: { $gte: start }
    });
    if (conflicts >= dress.stock) {
      return res.status(409).json({ message: "This dress is already booked for some or all of those dates." });
    }
    const days = Math.floor((new Date(end.toDateString()) - new Date(start.toDateString())) / 86400000) + 1;
    const booking = await Booking.create({
      user: req.user._id, dress: dressId, startDate: start, returnDate: end,
      days, totalAmount: days * dress.price, size, color,
      holdExpiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });
    res.status(201).json(await booking.populate("dress"));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get("/mine", async (req, res) => {
  res.json(await Booking.find({ user: req.user._id }).populate("dress").sort({ createdAt: -1 }));
});
router.get("/", adminOnly, async (req, res) => {
  res.json(await Booking.find().populate("dress").populate("user", "name email").sort({ createdAt: -1 }));
});
router.patch("/:id/cancel", async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.status !== "pending") return res.status(400).json({ message: "Only pending bookings can be cancelled." });
  booking.status = "cancelled";
  await booking.save();
  res.json(booking);
});
router.patch("/:id/status", adminOnly, async (req, res) => {
  if (!["pending", "confirmed", "cancelled", "completed"].includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid booking status." });
  }
  const booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  res.json(booking);
});
module.exports = router;
