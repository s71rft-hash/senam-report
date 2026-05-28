const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    input: { type: String, trim: true, default: "" },
    type: { type: String, lowercase: true, trim: true, required: true },
    status: { type: String, default: "unknown", lowercase: true, trim: true },
    output: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

module.exports = mongoose.model("cached_reports", schema);
