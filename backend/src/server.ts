import participantRoutes from "./routes/participantRoutes";
import messageRoutes from "./routes/messageRoutes";
import meetingRoutes from "./routes/meetingRoutes";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import { AccessToken } from "livekit-server-sdk";
import { randomUUID } from "crypto";

import Meeting from "./models/Meeting";
import Participant from "./models/Participant";

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

// API Routes
app.use("/api/meetings", meetingRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/participants", participantRoutes);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Health Check API
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "MeetLite backend is running!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Not connected",
  });
});

// Generate LiveKit Token and Save Meeting Details
app.post("/api/token", async (req, res) => {
  try {
    const { roomName, participantName } = req.body;

    if (
      typeof roomName !== "string" ||
      !roomName.trim() ||
      typeof participantName !== "string" ||
      !participantName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Room name and participant name are required",
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Database is not connected",
      });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const livekitUrl = process.env.LIVEKIT_URL;

    if (!apiKey || !apiSecret || !livekitUrl) {
      return res.status(500).json({
        success: false,
        message: "LiveKit credentials are missing",
      });
    }

    const cleanRoomName = roomName.trim();
    const cleanParticipantName = participantName.trim();

    // Find an existing meeting
    const meeting = await Meeting.findOne({
      roomId: cleanRoomName,
    });

    // Reject invalid meeting IDs
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Meeting not found. Please check your invite link.",
      });
    }

    // Reject ended meetings
    if (meeting.status === "ended") {
      return res.status(410).json({
        success: false,
        message: "This meeting has ended.",
      });
    }

    // Generate unique participant identity
    const identity = randomUUID();

    // Save participant in MongoDB
    const participant = await Participant.create({
      meetingId: meeting._id,
      participantName: cleanParticipantName,
      identity: identity,
      joinedAt: new Date(),
    });

    // Generate LiveKit access token
    const token = new AccessToken(apiKey, apiSecret, {
      identity: identity,
    });

    token.addGrant({
      roomJoin: true,
      room: cleanRoomName,
      canPublish: true,
      canSubscribe: true,
    });

    const jwt = await token.toJwt();

    return res.status(200).json({
      success: true,
      message: "Meeting joined successfully",
      token: jwt,
      serverUrl: livekitUrl,
      identity: identity,
      meetingId: meeting._id,
      participantId: participant._id,
    });
  } catch (error) {
    console.error("Token generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate meeting token",
    });
  }
});

// Socket.IO Connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// MongoDB Connection and Server Start
const startServer = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing from backend .env file");
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully!");

    server.listen(PORT, () => {
      console.log(`MeetLite server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();