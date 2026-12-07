const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const userRoutes = require("./routes/user.routes");
const roomRoutes = require("./routes/room.routes");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

app.use(cors({ origin: env.clientOrigins, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
