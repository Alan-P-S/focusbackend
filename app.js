
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { sequelize } = require("./models");

const app = express();

app.use(cors({
  origin: ["https://letfoucs.netlify.app","http://127.0.0.1:5500"], // Change to your frontend URL
  credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/study-sessions", require("./routes/studyRoutes"));
app.use("/api/leaderboard", require("./routes/leaderboardRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.get("/", (req, res) => {
  res.send("Focus API is running!");
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    await sequelize.authenticate();
    console.log("MySQL connected successfully");

    await sequelize.sync();
    console.log("Database synchronized");

    app.listen(PORT, () => {
      console.log(`Focus API running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup error:", error);
  }
}

startServer();
