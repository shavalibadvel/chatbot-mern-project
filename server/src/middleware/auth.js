const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");

// Express 5 forwards errors thrown in async handlers to the error middleware.
module.exports = async function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const token =
    req.cookies?.accessToken || (header.startsWith("Bearer ") ? header.slice(7) : null);
  if (!token) throw new ApiError(401, "Unauthorized Request - No token provided");

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new ApiError(401, "Invalid access token");
  }

  const user = await User.findById(payload.sub).select("+tokenVersion");
  if (!user) throw new ApiError(401, "User not found");
  if (user.tokenVersion !== payload.ver) throw new ApiError(401, "Invalid access token");

  req.user = user;
  next();
};
