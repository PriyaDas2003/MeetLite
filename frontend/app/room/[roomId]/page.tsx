
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";

import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
} from "@livekit/components-react";

import PersistentChat from "../../../components/PersistentChat";

function MeetingRoomContent() {
  const params = useParams();
  const router = useRouter();

  const roomId = params.roomId as string;

  const [participantName, setParticipantName] = useState("");
  const [token, setToken] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [identity, setIdentity] = useState("");
  const [participantId, setParticipantId] = useState("");
  const [loading, setLoading] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");

  // Join meeting
  const joinMeeting = async () => {
    if (!participantName.trim()) {
      setError("Please enter your name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://meetlite-backend-cqmi.onrender.com/api/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            roomName: roomId,
            participantName: participantName.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not join meeting.");
      }

      setToken(data.token);
      setServerUrl(data.serverUrl);
      setIdentity(data.identity);
      setParticipantId(data.participantId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy invite link
  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Invite link copied!");
    } catch {
      setError("Could not copy invite link.");
    }
  };

  // Save participant leave time
  const leaveMeeting = async () => {
    if (leaving) return;

    setLeaving(true);

    try {
      if (participantId) {
        const response = await fetch(
          `https://meetlite-backend-cqmi.onrender.com/api/participants/${participantId}/leave`,
          {
            method: "PATCH",
          }
        );

        if (!response.ok) {
          throw new Error("Could not save participant leave time.");
        }
      }
    } catch (err) {
      console.error("Participant leave error:", err);
    } finally {
      setToken("");
      setServerUrl("");
      setIdentity("");
      setParticipantId("");
      router.push("/");
    }
  };

  // Meeting screen
  if (token && serverUrl) {
    return (
      <div className="min-h-screen bg-slate-950">
        <header className="flex justify-between items-center p-4 text-white">
          <h1 className="text-2xl font-bold text-blue-400">
            MeetLite.
          </h1>

          <button
            onClick={copyInviteLink}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
          >
            Copy Invite Link
          </button>
        </header>

        <LiveKitRoom
          video={true}
          audio={true}
          token={token}
          serverUrl={serverUrl}
          connect={true}
          onDisconnected={leaveMeeting}
          data-lk-theme="default"
          style={{ height: "calc(100vh - 76px)" }}
        >
          <div className="flex h-full min-h-0">
            <div className="flex-1 min-w-0">
              <VideoConference />
            </div>

            <div className="w-80 shrink-0 border-l border-neutral-700">
              <PersistentChat
                roomId={roomId}
                participantName={participantName}
                identity={identity}
              />
            </div>
          </div>

          <RoomAudioRenderer />
        </LiveKitRoom>
      </div>
    );
  }

  // Join screen
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-blue-400 mb-6">
          MeetLite.
        </h1>

        <h2 className="text-2xl font-semibold mb-2">
          Join Meeting
        </h2>

        <p className="text-slate-400 mb-6">
          Meeting ID: {roomId}
        </p>

        <label className="block mb-2 text-sm">
          Enter your name
        </label>

        <input
          type="text"
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
          placeholder="Your name"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mb-4 text-white"
        />

        {error && (
          <p className="text-red-400 mb-4">{error}</p>
        )}

        <button
          onClick={joinMeeting}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-3 rounded-lg font-semibold"
        >
          {loading ? "Joining..." : "Join Meeting"}
        </button>

        <button
          onClick={() => router.push("/")}
          className="w-full mt-3 bg-slate-700 hover:bg-slate-600 py-3 rounded-lg"
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}

export default function MeetingRoom() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          Loading meeting...
        </div>
      }
    >
      <MeetingRoomContent />
    </Suspense>
  );
}
