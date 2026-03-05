const express = require('express');
const http = require('http'); 
const { Server } = require('socket.io'); 
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app); 

const io = new Server(server, {
    cors: {
        origin: 'http://localhost:5173', 
        methods: ["GET", "POST"]
    }
});

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.set('socketio', io);

// --- Socket.io Connection Logic ---
io.on('connection', (socket) => {
    console.log('⚡ User connected:', socket.id);

    // 1. Join Private Token Room
    socket.on('join_token_room', (tokenNumber) => {
        // We ensure the room name format is consistent: "token_5"
        const roomName = `token_${tokenNumber}`;
        socket.join(roomName);
        console.log(`👤 Patient with Token #${tokenNumber} joined room: ${roomName}`);
    });

    // 2. Global Broadcast for Doctor Delay
    socket.on('doctor_delay', (data) => {
        console.log('📢 Broadcasting Doctor Delay:', data.msg);
        io.emit('global_notification', data.msg); 
    });

    // 3. NEW: Call Next Patient & Alert the following two
    socket.on('call_next', (currentToken) => {
        const current = parseInt(currentToken);
        console.log(`👨‍⚕️ Doctor is calling Token #${current}`);

        // Notify the person who is actually called
        io.to(`token_${current}`).emit('queue_update', {
            message: "It's your turn! Please proceed to the doctor's cabin immediately."
        });

        // Notify the next 2 people to get ready
        const next1 = current + 1;
        const next2 = current + 2;

        io.to(`token_${next1}`).emit('queue_update', {
            message: "You are next in line! Please move toward the doctor's cabin."
        });

        io.to(`token_${next2}`).emit('queue_update', {
            message: "You are 2nd in line. Please be ready shortly."
        });
    });

    socket.on('disconnect', () => {
        console.log('❌ User disconnected:', socket.id);
    });
});

// --- Routes ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send({ error: 'Something went wrong on the server!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket enabled for real-time queue updates`);
});