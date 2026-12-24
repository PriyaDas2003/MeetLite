import express from "express";
import Meeting from "../models/Meeting";
import Message from "../models/Message";

const router = express.Router();

// Save a chat message
router.post("/", async (req, res) => {
  try {
    const {
      roomId,
      senderName,
      senderIdentity,
      message,
    } = req.body;

    if (
      !roomId ||
      !senderName ||
      !senderIdentity ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All message details are required",
      });
    }

    const meeting = await Meeting.findOne({
      roomId,
      status: "active",
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Active meeting not found",
      });
    }

    const savedMessage = await Message.create({
      meetingId: meeting._id,
      senderName,
      senderIdentity,
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Message saved successfully",
      data: savedMessage,
    });
  } catch (error) {
    console.error("Save message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save message",
    });
  }
});

// Get chat history
router.get("/:roomId", async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      roomId: req.params.roomId,
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Meeting not found",
      });
    }

    const messages = await Message.find({
      meetingId: meeting._id,
    }).sort({ sentAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get chat history",
    });
  }
});

export default router;
