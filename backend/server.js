```javascript
// ========================================
// 1. DNS CONFIGURATION
// ========================================

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// ========================================
// 2. IMPORT PACKAGES
// ========================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

// ========================================
// 3. LOAD ENVIRONMENT VARIABLES
// ========================================

dotenv.config();

// ========================================
// 4. CREATE EXPRESS APPLICATION
// ========================================

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

// ========================================
// 5. MIDDLEWARE
// ========================================

app.use(cors());
app.use(express.json());

// ========================================
// 6. SOCKET.IO CONFIGURATION
// ========================================

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

app.set("io", io);

// Socket connection
io.on("connection", (socket) => {
    console.log("A client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("A client disconnected:", socket.id);
    });
});

// ========================================
// 7. NOTE ROUTES
// ========================================

const noteRoutes = require("./routes/noteRoutes");

app.use("/api/notes", noteRoutes);

// ========================================
// 8. HOME ROUTE
// ========================================

app.get("/", (req, res) => {
    res.send("Welcome to NoteNest API!");
});

// ========================================
// 9. HEALTH CHECK ROUTE
// ========================================

app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "NoteNest server is running"
    });
});

// ========================================
// 10. START SERVER
// ========================================

async function startServer() {
    try {

        // Check MongoDB connection string
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error(
                "MONGO_URI is missing. Configure it in Render Environment."
            );
        }

        // Connect to MongoDB
        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully");

        // Start server
        server.listen(PORT, "0.0.0.0", () => {
            console.log(`NoteNest running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server startup error:", error.message);

        process.exit(1);
    }
}

// ========================================
// 11. RUN APPLICATION
// ========================================

startServer();
```