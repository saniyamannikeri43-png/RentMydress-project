const mongoose = require("mongoose");
const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  dress: { type: mongoose.Schema.Types.ObjectId, ref: "Dress", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, trim: true, maxlength: 1000, default: "" }
}, { timestamps: true });
reviewSchema.index({ user: 1, dress: 1 }, { unique: true });
module.exports = mongoose.model("Review", reviewSchema);
