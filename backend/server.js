const dns = require("dns");

// Configure DNS
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make Socket.IO available in routes
app.set("io", io);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to NoteNest API!");
});

// Health check route
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "NoteNest server is running"
    });
});

// Notes routes
const noteRoutes = require("./routes/noteRoutes");
app.use("/api/notes", noteRoutes);

// Socket.IO connection
io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("A user disconnected:", socket.id);
    });
});

// Server startup
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error("MONGO_URI is missing from environment variables");
        }

        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully");

        server.listen(PORT, () => {
            console.log("NoteNest running on port " + PORT);
        });

    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
        process.exit(1);
    }
}

startServer();