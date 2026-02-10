const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const http = require('http');
const { Server } = require("socket.io");
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:5174"], // Allow Client URL
        methods: ["GET", "POST"]
    }
});

app.set("io", io); // Make io accessible in controllers

const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');

// Middleware
app.use(express.json()); // Allow JSON data in Body
app.use(cors()); // Allow Frontend to talk to Backend

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (req, res) => {
    res.send('Server is running and DB is connected!');
});

// Socket.io
io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Join a room based on User ID
    socket.on('join_room', (userId) => {
        if (userId) {
            socket.join(userId);
            console.log(`User ${userId} joined their room`);
        }
    });

    socket.on('sendMessage', async (data) => {
        try {
            const { sender, recipient, content } = data;

            const newMessage = new Message({
                sender,
                recipient,
                content,
            });
            await newMessage.save();

            // Populate sender details before emitting
            const populatedMessage = await newMessage.populate('sender', 'username');

            // Emit to recipient's room
            if (recipient) {
                io.to(recipient).emit('receiveMessage', populatedMessage);
            }

            // Emit back to sender
            io.to(sender).emit('receiveMessage', populatedMessage);
        } catch (error) {
            console.error("Error saving message:", error);
        }
    });

    // Video Call Signaling
    socket.on("callUser", (data) => {
        io.to(data.userToCall).emit("callUser", {
            signal: data.signalData,
            from: data.from,
            name: data.name
        });
    });

    socket.on("answerCall", (data) => {
        io.to(data.to).emit("callAccepted", data.signal);
    });

    socket.on("endCall", (data) => {
        io.to(data.to).emit("callEnded");
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
        socket.broadcast.emit("callEnded");
    });
});

server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
