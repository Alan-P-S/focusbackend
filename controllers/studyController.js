
const { StudySession } = require("../models");
const { Op, fn, col } = require("sequelize");

// CREATE STUDY SESSION
exports.createSession = async (req, res) => {
  try {
    const {
      subject,
      mode,
      startTime,
      endTime,
      smileCount,
      durationSeconds
    } = req.body;

    if (
      !subject ||
      !mode ||
      !startTime ||
      !endTime ||
      durationSeconds === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all session details"
      });
    }

    const validModes = [
      "Pomodoro",
      "Long focus",
      "Short break"
    ];

    if (!validModes.includes(mode)) {
      return res.status(400).json({
        message: "Invalid study mode"
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = Number(durationSeconds);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        message: "Invalid session start or end time"
      });
    }

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 24 * 60 * 60
    ) {
      return res.status(400).json({
        message: "Invalid session duration"
      });
    }

    if (!subject.trim()) {
      return res.status(400).json({
        message: "Subject cannot be empty"
      });
    }

    const session = await StudySession.create({
      subject: subject.trim(),
      mode,
      startTime: start,
      endTime: end,
      durationSeconds: duration,
      smileCount:smileCount,

      // Always use the authenticated user's ID
      userId: req.user.userId
    });

    return res.status(201).json({
      message: "Study session saved successfully",
      session
    });

  } catch (error) {
    console.error("Create session error:", error);

    return res.status(500).json({
      message: "Could not save study session"
    });
  }
};


// GET ALL SESSIONS FOR LOGGED-IN USER
exports.getSessions = async (req, res) => {
  try {
    const sessions = await StudySession.findAll({
      where: {
        userId: req.user.userId
      },
      order: [["startTime", "DESC"]]
    });

    return res.status(200).json({
      sessions
    });

  } catch (error) {
    console.error("Get sessions error:", error);

    return res.status(500).json({
      message: "Could not fetch study sessions"
    });
  }
};


// GET TODAY'S STUDY STATISTICS
exports.getTodayStats = async (req, res) => {
  try {
    // These boundaries use UTC. Adjust them if your app
    // defines a study day using the student's local timezone.
    const now = new Date();

    const startOfDay = new Date(now);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(now);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const sessions = await StudySession.findAll({
      where: {
        userId: req.user.userId,
        startTime: {
          [Op.between]: [startOfDay, endOfDay]
        },
        mode: {
          [Op.ne]: "Short break"
        }
      },
      attributes: [
        [fn("SUM", col("durationSeconds")), "totalSeconds"],
        [fn("COUNT", col("id")), "sessionCount"]
      ],
      raw: true
    });

    return res.status(200).json({
      totalSeconds: Number(sessions[0].totalSeconds) || 0,
      sessionCount: Number(sessions[0].sessionCount) || 0
    });

  } catch (error) {
    console.error("Today stats error:", error);

    return res.status(500).json({
      message: "Could not fetch today's statistics"
    });
  }
};
