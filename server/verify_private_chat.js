const io = require("socket.io-client");
const mongoose = require("mongoose");
const User = require("./models/User");
const Message = require("./models/Message");
require("dotenv").config();

// Connect to DB to get user IDs
mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to DB");

    // Get two users
    const users = await User.find().limit(2);
    if (users.length < 2) {
        console.log("Need at least 2 users to test private chat.");
        process.exit(1);
    }

    const user1 = users[0];
    const user2 = users[1];

    console.log(`Testing with User1: ${user1.username} (${user1._id})`);
    console.log(`Testing with User2: ${user2.username} (${user2._id})`);

    const socket1 = io("http://localhost:5000");
    const socket2 = io("http://localhost:5000");

    socket1.on("connect", () => {
        console.log("Socket1 connected");
        socket1.emit("join_room", user1._id.toString());

        // Send message from User1 to User2
        setTimeout(() => {
            console.log("Socket1 sending message to User2...");
            socket1.emit("sendMessage", {
                sender: user1._id,
                recipient: user2._id,
                content: "Hello User2 from User1 (Private)"
            });
        }, 1000);
    });

    socket2.on("connect", () => {
        console.log("Socket2 connected");
        socket2.emit("join_room", user2._id.toString());
    });

    socket2.on("receiveMessage", (data) => {
        console.log("Socket2 received message:", data.content);
        if (data.sender._id.toString() === user1._id.toString() && data.content === "Hello User2 from User1 (Private)") {
            console.log("SUCCESS: Private message received correctly!");
            process.exit(0);
        }
    });

    // Timeout
    setTimeout(() => {
        console.log("Test timed out.");
        process.exit(1);
    }, 5000);

}).catch(err => console.error(err));
