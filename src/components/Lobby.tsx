"use client";

import React, { useState, useEffect, useRef } from "react";
import { Camera, Mic, Video, Users, ArrowRight } from "lucide-react";

interface LobbyProps {
  onJoin: (roomName: string, userName: string) => void;
  initialRoom?: string;
  initialName?: string;
  isNameFixed?: boolean;
}

export default function Lobby({ 
  onJoin, 
  initialRoom = "", 
  initialName = "",
  isNameFixed = false
}: LobbyProps) {
  const [roomName, setRoomName] = useState(initialRoom);
  const [userName, setUserName] = useState(initialName);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (initialRoom) setRoomName(initialRoom);
    if (initialName) setUserName(initialName);
  }, [initialRoom, initialName]);

  useEffect(() => {
    async function startPreview() {
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setStream(media);
        if (videoRef.current) {
          videoRef.current.srcObject = media;
        }
      } catch (err) {
        console.error("Error accessing media devices:", err);
      }
    }

    startPreview();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomName && userName) {
      onJoin(roomName, userName);
    }
  };

  return (
    <div className="lobby-container fade-in">
      <div className="lobby-card glass">
        <div className="preview-section">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="video-preview"
          />
          <div className="preview-overlay">
            <div className="status-badge">
              <div className="pulse-dot"></div>
              Live Preview
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="header">
            <h1>Office <span>Meet</span></h1>
            <p>Connect with your team instantly.</p>
          </div>

          <form onSubmit={handleSubmit} className="lobby-form">
            <div className="input-group">
              <label htmlFor="userName">Your Name</label>
              <div className="input-wrapper">
                <Users size={18} />
                <input
                  id="userName"
                  type="text"
                  placeholder="e.g. John Doe"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  readOnly={isNameFixed}
                  style={isNameFixed ? { color: "#22c55e", fontWeight: "600", cursor: "not-allowed" } : {}}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="roomName">Room Name</label>
              <div className="input-wrapper">
                <Video size={18} />
                <input
                  id="roomName"
                  type="text"
                  placeholder="e.g. Marketing Sync"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary join-btn">
              Join Meeting <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .lobby-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 2rem;
          background: #0a0f0a;
          background-image:
            linear-gradient(rgba(34, 197, 94, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 197, 94, 0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        .lobby-card {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          max-width: 960px;
          width: 100%;
          border-radius: 2px;
          overflow: hidden;
          border: 1px solid rgba(34, 197, 94, 0.2);
          box-shadow: 0 0 60px rgba(34, 197, 94, 0.06);
        }

        @media (max-width: 768px) {
          .lobby-container {
            padding: 1rem;
          }
          .lobby-card {
            grid-template-columns: 1fr;
          }
          .preview-section {
            height: 240px;
          }
          .form-section {
            padding: 1.5rem;
          }
          .header h1 {
            font-size: 1.5rem;
          }
          .header p {
            margin-bottom: 1.25rem;
          }
          .lobby-form {
            gap: 1rem;
          }
          input {
            padding: 0.75rem;
            font-size: 0.875rem;
          }
          .join-btn {
            height: 2.75rem;
            font-size: 0.8125rem;
          }
        }

        .preview-section {
          position: relative;
          background: #050a05;
          overflow: hidden;
        }

        .video-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transform: scaleX(-1);
        }

        .preview-overlay {
          position: absolute;
          top: 1rem;
          left: 1rem;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.875rem;
          background: rgba(10, 15, 10, 0.75);
          backdrop-filter: blur(8px);
          border-radius: 2px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #22c55e;
        }

        .pulse-dot {
          width: 7px;
          height: 7px;
          background: #22c55e;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }

        .form-section {
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #0d140d;
        }

        .header h1 {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 0.375rem;
          color: white;
          letter-spacing: -0.02em;
        }

        .header h1 span {
          color: #22c55e;
        }

        .header p {
          color: #7aad7a;
          margin-bottom: 2rem;
          font-size: 0.875rem;
        }

        .lobby-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .input-group label {
          font-size: 0.7rem;
          font-weight: 700;
          color: #7aad7a;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          background: #0a0f0a;
          border: 1px solid rgba(34, 197, 94, 0.2);
          border-radius: 2px;
          padding: 0 0.875rem;
          transition: all 0.2s;
        }

        .input-wrapper:focus-within {
          border-color: #22c55e;
          background: #0f1b0f;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1);
        }

        .input-wrapper :global(svg) {
          color: #22c55e;
          opacity: 0.7;
        }

        input {
          background: transparent;
          border: none;
          padding: 0.875rem;
          color: white;
          width: 100%;
          outline: none;
          font-size: 0.9375rem;
        }

        input::placeholder {
          color: #4d7a4d;
        }

        .join-btn {
          margin-top: 0.5rem;
          height: 3rem;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}
