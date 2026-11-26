const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getMessages,
    sendMessage
} = require("../controllers/chatController");

router.get("/messages", protect, getMessages);
router.post("/messages", protect, sendMessage);

module.exports = router;