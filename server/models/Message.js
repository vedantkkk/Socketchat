const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false, // Optional for global chat (if we keep it), or true for private only. Let's make it false for backward compat or global chat.
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
