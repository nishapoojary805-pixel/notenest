```javascript
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

app.set("io", io);

io.on("connection", (socket) => {
    console.log("A client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("A client disconnected:", socket.id);
    });
});

const noteRoutes = require("./routes/noteRoutes");

app.use("/api/notes", noteRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to NoteNest API!");
});

app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "NoteNest server is running"
    });
});

async function startServer() {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error("MONGO_URI is missing. Configure it in Render Environment.");
        }

        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully");

        server.listen(PORT, "0.0.0.0", () => {
            console.log("NoteNest running on port " + PORT);
        });

    } catch (error) {
        console.error("Server startup error:", error.message);
        process.exit(1);
    }
}

startServer();
```