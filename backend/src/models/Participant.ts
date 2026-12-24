
import mongoose, { Schema, Document } from "mongoose";

export interface IParticipant extends Document {
  meetingId: mongoose.Types.ObjectId;
  participantName: string;
  identity: string;
  joinedAt: Date;
  leftAt?: Date;
}

const ParticipantSchema = new Schema<IParticipant>(
  {
    meetingId: {
      type: Schema.Types.ObjectId,
      ref: "Meeting",
      required: true,
    },

    participantName: {
      type: String,
      required: true,
      trim: true,
    },

    identity: {
      type: String,
      required: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    leftAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Participant = mongoose.model<IParticipant>(
  "Participant",
  ParticipantSchema
);

export default Participant;
