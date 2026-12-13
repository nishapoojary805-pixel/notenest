// DNS configuration
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Import packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Port configuration
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO configuration
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Make Socket.IO available in routes
app.set("io", io);

// Socket.IO connection
io.on("connection", (socket) => {

    console.log("A client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("A client disconnected:", socket.id);
    });

});

// Import Note routes
const noteRoutes = require("./routes/noteRoutes");

// Use Note routes
app.use("/api/notes", noteRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to NoteNest API!");
});

// Health check route
app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "NoteNest server is running"
    });
});

// Start server
async function startServer() {

    try {

        // Connect MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        // Start HTTP and Socket.IO server
        server.listen(PORT, "127.0.0.1", () => {

            console.log(
                `NoteNest running at http://127.0.0.1:${PORT}`
            );

        });

    } catch (error) {

        console.error("Server startup error:", error.message);

        process.exit(1);

    }

}

// Run application
startServer();