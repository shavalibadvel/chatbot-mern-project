const { Schema, model } = require("mongoose");

const roomSchema = new Schema(
  {
    users: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    // Sorted "idA:idB". The unique index guarantees one room per pair.
    pairKey: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

roomSchema.index({ users: 1 });

module.exports = model("Room", roomSchema);
