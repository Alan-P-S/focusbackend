const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
    const ChatMessage = sequelize.define("ChatMessage", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        content: {
            type: DataTypes.STRING(1000),
            allowNull: false,
            validate: {
                notEmpty: true,
                len: [1, 1000]
            }
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: "chat_messages",
        timestamps: true
    });

    return ChatMessage;
};