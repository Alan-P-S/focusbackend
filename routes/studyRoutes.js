
const express = require("express");
const router = express.Router();

const {
  createSession,
  getSessions,
  getTodayStats
} = require("../controllers/studyController");

const protect = require("../middleware/authMiddleware");

// All study routes require login
router.post("/", protect, createSession);
router.get("/", protect, getSessions);
router.get("/today-stats", protect, getTodayStats);

module.exports = router;
