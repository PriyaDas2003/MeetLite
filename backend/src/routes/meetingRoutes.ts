
import express from "express";
import Meeting from "../models/Meeting";

const router = express.Router();

// Create a new meeting
router.post("/", async (req, res) => {
  try {
    const { roomId } = req.body;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "Room ID is required",
      });
    }

    const existingMeeting = await Meeting.findOne({ roomId });

    if (existingMeeting) {
      return res.status(409).json({
        success: false,
        message: "Meeting already exists",
      });
    }

    const meeting = await Meeting.create({ roomId });

    return res.status(201).json({
      success: true,
      meeting,
    });
  } catch (error) {
    console.error("Create meeting error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create meeting",
    });
  }
});

// Get meeting details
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

    return res.status(200).json({
      success: true,
      meeting,
    });
  } catch (error) {
    console.error("Get meeting error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get meeting",
    });
  }
});

// End a meeting
router.patch("/:roomId/end", async (req, res) => {
  try {
    const meeting = await Meeting.findOneAndUpdate(
      { roomId: req.params.roomId },
      {
        status: "ended",
        endedAt: new Date(),
      },
      { new: true }
    );

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Meeting not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Meeting ended successfully",
      meeting,
    });
  } catch (error) {
    console.error("End meeting error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to end meeting",
    });
  }
});

export default router;
