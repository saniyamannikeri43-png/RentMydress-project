const router = require("express").Router();
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Booking = require("../models/Booking");
const { protect } = require("../middleware/auth");
router.use(protect);

router.post("/order", async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: "Online payment is not configured. Add Razorpay credentials to backend/.env." });
    }
    const booking = await Booking.findOne({ _id: req.body.bookingId, user: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status !== "pending" || !booking.holdExpiresAt || booking.holdExpiresAt < new Date()) {
      return res.status(409).json({ message: "This booking hold has expired. Please create a new booking." });
    }
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await razorpay.orders.create({
      amount: Math.round(booking.totalAmount * 100),
      currency: "INR",
      receipt: String(booking._id)
    });
    booking.paymentOrderId = order.id;
    await booking.save();
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/verify", async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ message: "Online payment is not configured." });
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    const received = Buffer.from(razorpay_signature || "");
    const expectedBuffer = Buffer.from(expected);
    if (received.length !== expectedBuffer.length || !crypto.timingSafeEqual(received, expectedBuffer)) {
      return res.status(400).json({ message: "Payment verification failed" });
    }
    const current = await Booking.findOne({ _id: bookingId, user: req.user._id });
    if (!current || current.status !== "pending" || current.paymentOrderId !== razorpay_order_id ||
        !current.holdExpiresAt || current.holdExpiresAt < new Date()) {
      return res.status(409).json({ message: "This booking hold has expired. Please book again." });
    }
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, user: req.user._id, paymentOrderId: razorpay_order_id, status: "pending" },
      { paymentStatus: "paid", paymentReference: razorpay_payment_id, status: "confirmed" },
      { new: true }
    ).populate("dress");
    if (!booking) return res.status(409).json({ message: "Booking could not be confirmed." });
    res.json({ message: "Payment successful", booking });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
module.exports = router;
