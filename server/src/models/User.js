const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, select: false },
    avatar: { type: String, required: true },
    // Bumped on logout, which invalidates every token issued before it.
    tokenVersion: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

// The only fields that ever leave the server.
userSchema.methods.toPublic = function () {
  const { _id, fullName, username, email, avatar } = this;
  return { _id, fullName, username, email, avatar };
};

module.exports = model("User", userSchema);
