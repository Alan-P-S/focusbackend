const { ChatMessage, User } = require("../models");

// GET /api/chat/messages
const getMessages = async (req, res) => {
    try {
        const after = req.query.after;

        let messages;

        if (after !== undefined) {
            const lastId = Number(after);

            if (!Number.isSafeInteger(lastId) || lastId < 0) {
                return res.status(400).json({
                    message: "Invalid message cursor"
                });
            }

            messages = await ChatMessage.findAll({
                where: {
                    id: {
                        [require("sequelize").Op.gt]: lastId
                    }
                },
                include: [{
                    model: User,
                    as: "sender",
                    attributes: ["id", "name"]
                }],
                order: [["id", "ASC"]],
                limit: 100
            });
        } else {
            // Initial load: get the latest 50 messages
            messages = await ChatMessage.findAll({
                include: [{
                    model: User,
                    as: "sender",
                    attributes: ["id", "name"]
                }],
                order: [["id", "DESC"]],
                limit: 50
            });

            messages.reverse();
        }

        res.json({ messages });

    } catch (error) {
        console.error("Get messages error:", error);

        res.status(500).json({
            message: "Unable to load messages"
        });
    }
};


// POST /api/chat/messages
const sendMessage = async (req, res) => {
    try {
        const { content } = req.body;

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        const cleanedContent = content.trim();

        if (cleanedContent.length > 1000) {
            return res.status(400).json({
                message: "Message cannot exceed 1000 characters"
            });
        }

        // Sender ID comes from the verified JWT
        const newMessage = await ChatMessage.create({
            content: cleanedContent,
            userId: req.user.userId
        });

        const message = await ChatMessage.findByPk(newMessage.id, {
            include: [{
                model: User,
                as: "sender",
                attributes: ["id", "name"]
            }]
        });

        res.status(201).json({
            message: "Message sent successfully",
            chatMessage: message
        });

    } catch (error) {
        console.error("Send message error:", error);

        res.status(500).json({
            message: "Unable to send message"
        });
    }
};

module.exports = {
    getMessages,
    sendMessage
};