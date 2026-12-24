
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const createMeeting = async () => {
    try {
      setLoading(true);

      const newRoomId = crypto.randomUUID().slice(0, 8);

      const response = await fetch("https://meetlite-backend-cqmi.onrender.com/api/meetings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ roomId: newRoomId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create meeting");
      }

      router.push(`/room/${newRoomId}`);
    } catch (error) {
      console.error("Create meeting error:", error);
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const joinMeeting = () => {
    if (!roomId.trim()) {
      alert("Please enter a meeting ID");
      return;
    }

    router.push(`/room/${roomId.trim()}`);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <header className="flex justify-between items-center mb-16">
          <h1 className="text-3xl font-bold text-blue-400">
            MeetLite.
          </h1>
          <span className="text-slate-400">
            Simple. Secure. Connected.
          </span>
        </header>

        <section className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-5">
            Video meetings,
            <span className="text-blue-400"> made simple.</span>
          </h2>

          <p className="text-slate-400 text-lg">
            Connect with anyone, anywhere.
            Start a meeting or join using an invite link.
          </p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            <div className="text-4xl mb-5">📹</div>

            <h3 className="text-2xl font-semibold mb-3">
              Start a Meeting
            </h3>

            <p className="text-slate-400 mb-8">
              Create a new meeting and invite someone.
            </p>

            <button
              onClick={createMeeting}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg p-3 font-semibold"
            >
              {loading ? "Creating..." : "Create New Meeting"}
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            <div className="text-4xl mb-5">🔗</div>

            <h3 className="text-2xl font-semibold mb-3">
              Join a Meeting
            </h3>

            <p className="text-slate-400 mb-5">
              Enter your meeting ID to join a call.
            </p>

            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter Meeting ID"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mb-4 outline-none"
            />

            <button
              onClick={joinMeeting}
              className="w-full bg-slate-700 hover:bg-slate-600 rounded-lg p-3 font-semibold"
            >
              Join Meeting
            </button>
          </div>
        </div>

        <footer className="text-center text-slate-500 mt-16">
          © 2026 MeetLite. Built for better communication.
        </footer>
      </div>
    </main>
  );
}
