const mongoose = require("mongoose");
const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  dress: { type: mongoose.Schema.Types.ObjectId, ref: "Dress", required: true },
  startDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  days: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  size: String,
  color: String,
  status: { type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending" },
  paymentStatus: { type: String, enum: ["unpaid", "paid", "failed", "refunded"], default: "unpaid" },
  paymentReference: String,
  paymentOrderId: String,
  holdExpiresAt: Date
}, { timestamps: true });
module.exports = mongoose.model("Booking", bookingSchema);
