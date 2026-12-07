const env = require("./config/env");
const mongoose = require("mongoose");
const app = require("./app");
const User = require("./models/User");
const Room = require("./models/Room");

async function start() {
  await mongoose.connect(env.mongoUri);
  // Make sure the unique indexes exist before accepting requests.
  await Promise.all([User.init(), Room.init()]);
  app.listen(env.port, (error) => {
    if (error) throw error;
    console.log(`XChat API running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start:", error.message);
  process.exit(1);
});
