
import express from "express";
import mongoose from "mongoose";
import Participant from "../models/Participant";
import Meeting from "../models/Meeting";

const router = express.Router();

// Mark participant as left and check whether meeting should end
router.patch("/:participantId/leave", async (req, res) => {
  try {
    const { participantId } = req.params;

    // Validate participant ID
    if (!mongoose.Types.ObjectId.isValid(participantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid participant ID",
      });
    }

    // Find participant
    const participant = await Participant.findById(participantId);

    if (!participant) {
      return res.status(404).json({
        success: false,
        message: "Participant not found",
      });
    }

    // Prevent updating leave time multiple times
    if (participant.leftAt) {
      return res.status(200).json({
        success: true,
        message: "Participant has already left",
        participant,
      });
    }

    // Save participant leave time
    participant.leftAt = new Date();
    await participant.save();

    // Check whether another participant is still active
    const activeParticipants = await Participant.countDocuments({
      meetingId: participant.meetingId,
      leftAt: { $exists: false },
    });

    let meetingEnded = false;

    // End meeting if nobody remains
    if (activeParticipants === 0) {
      const meeting = await Meeting.findByIdAndUpdate(
        participant.meetingId,
        {
          status: "ended",
          endedAt: new Date(),
        },
        { new: true }
      );

      meetingEnded = Boolean(meeting);
    }

    return res.status(200).json({
      success: true,
      message: "Participant leave time saved successfully",
      meetingEnded,
      activeParticipants,
      participant,
    });
  } catch (error) {
    console.error("Participant leave error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update participant leave time",
    });
  }
});

export default router;
