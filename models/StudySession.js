
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const StudySession = sequelize.define("StudySession", {

    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    subject: {
      type: DataTypes.STRING(100),
      allowNull: false
    },

    smileCount: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    mode: {
      type: DataTypes.ENUM(
        "Pomodoro",
        "Long focus",
        "Short break"
      ),
      allowNull: false,
      defaultValue: "Pomodoro"
    },

    startTime: {
      type: DataTypes.DATE,
      allowNull: false
    },

    endTime: {
      type: DataTypes.DATE,
      allowNull: false
    },

    durationSeconds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }

  }, {
    tableName: "study_sessions",
    timestamps: true
  });

  return StudySession;
};