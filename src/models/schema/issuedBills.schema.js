const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    bill_key: { type: Number, required: true },
    firm_name: { type: String, lowercase: true, trim: true, required: true },
    remaining_visit: { type: Number, default: -1 },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

module.exports = mongoose.model("issuedBills", schema);
