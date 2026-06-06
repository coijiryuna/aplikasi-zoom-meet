"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Video, Info, Link as LinkIcon, Check, Copy, ArrowLeft } from "lucide-react";
import { createMeetingAction } from "@/app/actions/meeting";
import "../../dashboard.css";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function NewMeetingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [autoRoomId, setAutoRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdRoom, setCreatedRoom] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated" || (session?.user as any)?.role !== "ADMIN") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  useEffect(() => {
    // Generate 4-character alphanumeric room ID (e.g. A7z2)
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setAutoRoomId(result);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      startTime: formData.get("startTime") as string,
      endTime: formData.get("endTime") as string,
      roomName: formData.get("roomName") as string,
    };

    try {
      const res = await createMeetingAction(data);
      if (res.success) {
        setCreatedRoom(res.roomName);
      }
    } catch (error) {
      alert("Failed to create meeting");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const shortLink = createdRoom ? `${window.location.origin}/j/${createdRoom}` : "";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (createdRoom) {
    return (
      <div className="new-meeting-content fade-in">
        <header className="page-header">
          <h1>Meeting Created!</h1>
          <p>Your meeting has been scheduled successfully.</p>
        </header>

        <div className="success-card glass">
          <div className="success-icon">
            <Check size={48} />
          </div>
          <h2>Short Link Ready</h2>
          <p>Bagikan link ini kepada peserta untuk bergabung.</p>
          
          <div className="link-box">
            <LinkIcon size={18} />
            <input type="text" value={shortLink} readOnly />
            <button onClick={copyToClipboard} className="copy-btn">
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>

          <div className="success-actions">
            <Link href="/dashboard/meetings" className="btn btn-secondary">
              Go to Meetings
            </Link>
            <button onClick={() => window.location.reload()} className="btn btn-primary">
              Create Another
            </button>
          </div>
        </div>

        <style jsx>{`
          .success-card {
            max-width: 600px;
            padding: 3.5rem 2.5rem;
            text-align: center;
            border: 1px solid rgba(34, 197, 94, 0.3);
            border-radius: 4px;
            background: #111811;
            box-shadow: 0 20px 50px rgba(0,0,0,0.4);
            margin: 0 auto;
          }
          .success-icon {
            width: 80px;
            height: 80px;
            background: rgba(34, 197, 94, 0.1);
            color: #22c55e;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            margin: 0 auto 1.5rem;
            border: 2px solid rgba(34, 197, 94, 0.2);
          }
          h2 { color: white; margin-bottom: 0.5rem; }
          .success-card p { color: #7aad7a; margin-bottom: 2rem; }
          .link-box {
            background: #0a0f0a;
            border: 1px solid rgba(34, 197, 94, 0.2);
            padding: 0.5rem 0.5rem 0.5rem 1rem;
            border-radius: 4px;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 2.5rem;
          }
          .link-box input {
            background: transparent;
            border: none;
            color: #22c55e;
            flex: 1;
            font-size: 0.9375rem;
            outline: none;
            font-weight: 600;
          }
          .copy-btn {
            background: #22c55e;
            color: #050a05;
            border: none;
            padding: 0.6rem 1.25rem;
            border-radius: 2px;
            font-weight: 700;
            font-size: 0.8125rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            transition: all 0.2s;
          }
          .copy-btn:hover { background: #4ade80; }
          .success-actions { display: flex; gap: 1rem; justify-content: center; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="new-meeting-content fade-in">
      <header className="page-header">
        <div className="header-left">
          <Link href="/dashboard/meetings" className="back-link">
            <ArrowLeft size={16} /> Back
          </Link>
          <h1>Schedule New Meeting</h1>
          <p>Fill in the details to create a new video conference room.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="meeting-form glass">
        <div className="input-group">
          <label><Info size={18} /> Meeting Title</label>
          <input
            name="title"
            type="text"
            placeholder="e.g. Weekly Coordination"
            required
          />
        </div>

        <div className="input-group">
          <label><Info size={18} /> Description (Optional)</label>
          <textarea
            name="description"
            placeholder="What is this meeting about?"
            rows={3}
          />
        </div>

        <div className="form-grid">
          <div className="input-group">
            <label><Calendar size={18} /> Start Time</label>
            <input name="startTime" type="datetime-local" required />
          </div>

          <div className="input-group">
            <label><Clock size={18} /> End Time</label>
            <input name="endTime" type="datetime-local" required />
          </div>
        </div>

        <div className="input-group">
          <label><Video size={18} /> Room ID</label>
          <input
            name="roomName"
            type="text"
            value={autoRoomId}
            readOnly
            style={{ cursor: 'default', opacity: 0.85 }}
          />
          <p className="hint">ID Alphanumeric pendek (4 karakter), unik untuk setiap meeting.</p>
        </div>

        <div className="actions">
          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            {loading ? "Creating..." : "Create Meeting"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .header-left { display: flex; flex-direction: column; gap: 0.5rem; }
        .back-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #7aad7a;
          font-size: 0.8125rem;
          text-decoration: none;
          transition: color 0.2s;
        }
        .back-link:hover { color: #22c55e; }
      `}</style>
    </div>
  );
}
