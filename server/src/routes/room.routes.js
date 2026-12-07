const { Router } = require("express");
const rooms = require("../controllers/room.controller");
const requireAuth = require("../middleware/auth");

const router = Router();

router.use(requireAuth);
router.post("/init", rooms.initRoom);
router.get("/userrooms", rooms.userRooms);

module.exports = router;
