import mongoose, { Schema, Document } from "mongoose";
export interface IMessage extends Document {
  meetingId: mongoose.Types.ObjectId;
  senderName: string;
  senderIdentity: string;
  message: string;
  sentAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    meetingId: {
      type: Schema.Types.ObjectId,
      ref: "Meeting",
      required: true,
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
    },

    senderIdentity: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Message = mongoose.model<IMessage>(
  "Message",
  MessageSchema
);

export default Message;
