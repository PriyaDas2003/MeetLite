import mongoose, { Schema, Document } from "mongoose";
export interface IMeeting extends Document {
  roomId: string;
  status: "active" | "ended";
  createdAt: Date;
  endedAt?: Date;
}
const MeetingSchema = new Schema<IMeeting>(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
    },

    status: {
      type: String,
      enum: ["active", "ended"],
      default: "active",
    },

    endedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Meeting = mongoose.model<IMeeting>(
  "Meeting",
  MeetingSchema
);

export default Meeting;
