const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    ip: { type: String, trim: true, default: "" },
    url: { type: String, lowercase: false, trim: true, required: true },
    user: { type: String, trim: true, default: "" }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

module.exports = mongoose.model("visits", schema);
