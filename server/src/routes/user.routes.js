const { Router } = require("express");
const users = require("../controllers/user.controller");
const requireAuth = require("../middleware/auth");
const { failWith } = require("../middleware/error");

const router = Router();

router.post("/register", failWith("Something went wrong while registering the user"), users.register);
router.post("/login", users.login);
router.get("/logout", failWith("Error during logout process"), requireAuth, users.logout);
router.get("/me", requireAuth, users.me);
router.get("/search", requireAuth, users.search);

module.exports = router;
