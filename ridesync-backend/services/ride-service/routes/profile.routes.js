const express = require("express");
const router = express.Router();

const profileController = require("../controllers/profile.controller");
const { verifyToken, allowDriver } = require("../middleware/auth");

router.get("/", verifyToken, allowDriver, profileController.getProfile);
router.put("/", verifyToken, allowDriver, profileController.saveProfile);

module.exports = router;