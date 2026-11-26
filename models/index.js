const sequelize = require("../lib/database");

const UserModel = require("./User");
const StudySessionModel = require("./StudySession");
const ChatMessageModel = require("./ChatMessage");

const User = UserModel(sequelize);
const StudySession = StudySessionModel(sequelize);
const ChatMessage = ChatMessageModel(sequelize);

// Existing associations
User.hasMany(StudySession, {
    foreignKey: "userId",
    onDelete: "CASCADE"
});

StudySession.belongsTo(User, {
    foreignKey: "userId"
});

// Chat associations
User.hasMany(ChatMessage, {
    foreignKey: "userId",
    as: "chatMessages",
    onDelete: "CASCADE"
});

ChatMessage.belongsTo(User, {
    foreignKey: "userId",
    as: "sender"
});

module.exports = {
    sequelize,
    User,
    StudySession,
    ChatMessage
};