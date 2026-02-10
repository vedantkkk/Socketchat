const io = require("socket.io-client");

const socket = io("http://localhost:5000");

console.log("Connecting to server...");

socket.on("connect", () => {
    console.log("Connected to server with ID:", socket.id);

    // Simulate joining a room if needed (though our current implementation doesn't strictly enforce rooms for broadcast)
    socket.emit("join_room", "general");

    // Simulate sending a message
    const messageData = {
        sender: "65c3f...dummyID...", // We need a valid ID if the server checks, but the server expects an ObjectId. 
        // Note: The server tries to populate 'sender'. If ID is invalid, populate might fail or return null. 
        // Let's check server code: "const newMessage = new Message(...)". If ID is invalid cast, it might error.
        // We need a valid User ID. I'll fetch one or use a dummy if validation is loose.
        // Let's try to find a user first or just handle the error if it fails.
        // Actually, to be safe, I should probably just check connection first.
        content: "Hello from verification script!",
    };

    // For now, let's just test connection. If we want to test messaging, we need a valid user ID.
    // I will read the database or just use a known format.
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});

setTimeout(() => {
    socket.close();
    console.log("Test finished (timeout)");
}, 3000);
