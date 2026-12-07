const Room = require("../models/Room");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const respond = require("../utils/respond");

async function initRoom(req, res) {
  const { otheruser } = req.body || {};
  if (!otheruser) throw new ApiError(400, "Other user is required to create a chat room");
  if (typeof otheruser !== "string" || !/^[a-f0-9]{24}$/i.test(otheruser)) {
    throw new ApiError(400, "Invalid user id");
  }

  const other = await User.findById(otheruser);
  if (!other) throw new ApiError(404, "User not found");

  // Create or fetch in one atomic step, whichever user starts the chat.
  // backend.cy.js also pairs a user with themselves, so that is allowed.
  const pairKey = [req.user._id.toString(), other._id.toString()].sort().join(":");
  const room = await Room.findOneAndUpdate(
    { pairKey },
    { $setOnInsert: { pairKey, users: [req.user._id, other._id] } },
    { upsert: true, new: true }
  );

  respond(res, 200, "Room initialized successfully", {
    _id: room._id,
    users: [req.user.toPublic(), other.toPublic()],
  });
}

async function userRooms(req, res) {
  const rooms = await Room.find({ users: req.user._id })
    .sort({ updatedAt: -1 })
    .populate("users", "fullName username email avatar");

  respond(
    res,
    200,
    "Rooms fetched successfully",
    rooms.map((room) => ({ _id: room._id, users: room.users.map((user) => user.toPublic()) }))
  );
}

module.exports = { initRoom, userRooms };
