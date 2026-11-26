
const { User, StudySession } = require("../models");
const { Op, fn, col } = require("sequelize");

exports.getLeaderboard = async (req, res) => {
  try {
    const { period = "weekly" } = req.query;

    const validPeriods = ["weekly", "monthly", "all"];

    if (!validPeriods.includes(period)) {
      return res.status(400).json({
        message: "Invalid leaderboard period"
      });
    }

    let dateFilter = {};

    const now = new Date();

    if (period === "weekly") {
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 7);

      dateFilter = {
        startTime: {
          [Op.gte]: sevenDaysAgo
        }
      };
    }

    if (period === "monthly") {
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(now.getDate() - 30);

      dateFilter = {
        startTime: {
          [Op.gte]: thirtyDaysAgo
        }
      };
    }

    const students = await User.findAll({
      attributes: [
        "id",
        "name",
        [
          fn(
            "COALESCE",
            fn("SUM", col("StudySessions.durationSeconds")),
            0
          ),
          "totalSeconds"
        ]
      ],

      include: [
        {
          model: StudySession,
          attributes: [],
          required: false,
          where: {
            ...dateFilter,
            mode: {
              [Op.ne]: "Short break"
            }
          }
        }
      ],

      group: ["User.id", "User.name"],
      order: [[fn("SUM", col("StudySessions.durationSeconds")), "DESC"]],
      subQuery: false
    });

    const result = students.map((student) => ({
      userId: student.id,
      name: student.name,
      totalSeconds: Number(student.get("totalSeconds")) || 0
    }));

    return res.status(200).json({
      period,
      students: result
    });

  } catch (error) {
    console.error("Leaderboard error:", error);

    return res.status(500).json({
      message: "Could not load leaderboard"
    });
  }
};
