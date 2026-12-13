const express = require("express");
const router = express.Router();

const Note = require("../models/Note");

// GET all notes
router.get("/", async (req, res) => {
    try {
        const notes = await Note.find()
            .sort({ pinned: -1, createdAt: -1 });

        res.json({
            success: true,
            data: notes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// CREATE note
router.post("/", async (req, res) => {
    try {
        const { title, content, tags, colour, pinned } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title is required"
            });
        }

        const note = await Note.create({
            title,
            content,
            tags,
            colour,
            pinned
        });

        // Notify all connected browser tabs
        req.app.get("io").emit("note:created", note);

        res.status(201).json({
            success: true,
            data: note
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE note
router.put("/:id", async (req, res) => {
    try {
        const note = await Note.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        // Notify all connected browser tabs
        req.app.get("io").emit("note:updated", note);

        res.json({
            success: true,
            data: note
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE note
router.delete("/:id", async (req, res) => {
    try {
        const note = await Note.findByIdAndDelete(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        // Notify all connected browser tabs
        req.app.get("io").emit("note:deleted", {
            id: req.params.id
        });

        res.json({
            success: true,
            message: "Note deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;