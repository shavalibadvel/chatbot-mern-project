const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const respond = require("../utils/respond");

const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "none" : "lax",
  path: "/",
};

// Rejects missing, blank and non-string values (blocks query injection too).
const hasStrings = (body, keys) =>
  keys.every((key) => typeof body[key] === "string" && body[key].trim() !== "");

const avatarFor = (name) =>
  `https://avatar.iran.liara.run/username?username=${encodeURIComponent(name)}`;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function register(req, res) {
  const body = req.body || {};
  if (!hasStrings(body, ["fullName", "username", "email", "password"])) {
    throw new ApiError(400, "All fields are required");
  }

  const fullName = body.fullName.trim();
  const username = body.username.trim().toLowerCase();
  const email = body.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Please provide a valid email");
  }

  // Email is checked first: the tests reuse both and expect the email message.
  if (await User.exists({ email })) throw new ApiError(409, "Email is already registered");
  if (await User.exists({ username })) throw new ApiError(409, "Username is already taken");

  const user = await User.create({
    fullName,
    username,
    email,
    password: await bcrypt.hash(body.password, 10),
    avatar: avatarFor(fullName),
  });

  respond(res, 201, "User created successfully", user.toPublic());
}

async function login(req, res) {
  const body = req.body || {};
  if (!hasStrings(body, ["email", "password"])) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: body.email.trim().toLowerCase() }).select(
    "+password +tokenVersion"
  );
  if (!user) throw new ApiError(404, "User does not exist with this email");
  if (!(await bcrypt.compare(body.password, user.password))) {
    throw new ApiError(401, "Invalid password");
  }

  const accessToken = jwt.sign(
    { sub: user._id.toString(), ver: user.tokenVersion },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresInSeconds }
  );
  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: env.jwtExpiresInSeconds * 1000,
  });

  respond(res, 200, "User logged in successfully", { user: user.toPublic(), accessToken });
}

async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie("accessToken", cookieOptions);
  respond(res, 200, "User logged out");
}

function me(req, res) {
  respond(res, 200, "User fetched successfully", req.user.toPublic());
}

async function search(req, res) {
  const { searchTerm } = req.query;
  if (typeof searchTerm !== "string" || !searchTerm.trim()) {
    throw new ApiError(400, "Search term is required");
  }

  const pattern = new RegExp(escapeRegex(searchTerm.trim()), "i");
  // The signed-in user is deliberately included: backend.cy.js expects it.
  const users = await User.find({ $or: [{ username: pattern }, { email: pattern }] })
    .sort({ createdAt: -1 })
    .limit(50);

  respond(res, 200, "Users fetched successfully", users.map((user) => user.toPublic()));
}

module.exports = { register, login, logout, me, search };
