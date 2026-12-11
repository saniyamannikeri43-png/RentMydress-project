const mongoose = require("mongoose");
const dressSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, index: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 1 },
  images: [{ type: String }],
  sizes: [{ type: String }],
  colors: [{ type: String }],
  available: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  stock: { type: Number, default: 1, min: 0 }
}, { timestamps: true });
module.exports = mongoose.model("Dress", dressSchema);
