
"use client";

import { useChat } from "@livekit/components-react";
import { useEffect, useRef, useState } from "react";

interface ChatMessage {
  id: string;
  senderName: string;
  senderIdentity: string;
  message: string;
  sentAt: string;
}

interface PersistentChatProps {
  roomId: string;
  participantName: string;
  identity: string;
}

export default function PersistentChat({
  roomId,
  participantName,
  identity,
}: PersistentChatProps) {
  const { chatMessages, send } = useChat();

  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const processedMessages = useRef(new Set<string>());

  // Load saved messages from MongoDB
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await fetch(
          `https://meetlite-backend-cqmi.onrender.com/api/messages/${roomId}`
        );

        if (!response.ok) {
          throw new Error("Could not load chat history");
        }

        const data = await response.json();

        const messages = (data.messages || []).map(
          (item: {
            _id: string;
            senderName: string;
            senderIdentity: string;
            message: string;
            sentAt: string;
          }) => ({
            id: item._id,
            senderName: item.senderName,
            senderIdentity: item.senderIdentity,
            message: item.message,
            sentAt: item.sentAt,
          })
        );

        setHistory(messages);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load messages"
        );
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [roomId]);

  // Display messages received from other participants
  useEffect(() => {
    for (const item of chatMessages) {
      const senderIdentity = item.from?.identity || "";
      const messageId = item.id;

      if (!messageId || senderIdentity === identity) continue;
      if (processedMessages.current.has(messageId)) continue;

      processedMessages.current.add(messageId);

      setHistory((previous) => [
        ...previous,
        {
          id: messageId,
          senderName: senderIdentity,
          senderIdentity,
          message: item.message,
          sentAt: new Date().toISOString(),
        },
      ]);
    }
  }, [chatMessages, identity]);

  // Send message and save it in MongoDB
  const sendMessage = async () => {
    const message = text.trim();

    if (!message) return;

    try {
      setError("");

      await send(message);

      const response = await fetch(
        "https://meetlite-backend-cqmi.onrender.com/api/messages",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            roomId,
            senderName: participantName,
            senderIdentity: identity,
            message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Message sent, but could not save it");
      }

      const data = await response.json();

      setHistory((previous) => [
        ...previous,
        {
          id: data.data._id,
          senderName: participantName,
          senderIdentity: identity,
          message,
          sentAt: data.data.sentAt,
        },
      ]);

      setText("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send message"
      );
    }
  };

  return (
    <div className="h-full flex flex-col bg-neutral-900 text-white">
      <div className="p-4 border-b border-neutral-700 font-semibold">
        Messages
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading && (
          <p className="text-gray-400">Loading messages...</p>
        )}

        {history.map((item) => (
          <div key={item.id} className="break-words">
            <p className="text-xs text-blue-400">
              {item.senderName}
            </p>
            <p className="bg-neutral-800 rounded-lg p-2">
              {item.message}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-red-400 px-3 text-sm">{error}</p>
      )}

      <div className="p-3 border-t border-neutral-700 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") sendMessage();
          }}
          placeholder="Enter a message..."
          className="flex-1 min-w-0 bg-neutral-800 rounded-lg p-3 outline-none"
        />

        <button
          onClick={sendMessage}
          disabled={!text.trim()}
          className="bg-blue-600 px-4 rounded-lg disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
