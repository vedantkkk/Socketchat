const Message = require('../models/Message');

// Get conversation history between two users
const getConversation = async (req, res) => {
    try {
        const { userId } = req.params; // The other user ID
        const currentUserId = req.query.senderId; // Passed as query param for now, better from auth middleware

        if (!currentUserId || !userId) {
            return res.status(400).json({ message: "Missing user IDs" });
        }

        const messages = await Message.find({
            $or: [
                { sender: currentUserId, recipient: userId },
                { sender: userId, recipient: currentUserId }
            ]
        })
            .sort({ createdAt: 1 }) // Oldest first
            .populate('sender', 'username')
            .populate('recipient', 'username');

        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ message: "Error fetching messages", error: error.message });
    }
};

module.exports = { getConversation };
