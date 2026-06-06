"use client";

import React, { useState } from "react";
import Lobby from "@/components/Lobby";
import MeetingRoom from "@/components/MeetingRoom";
import { useSession, signIn, signOut } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";

export default function Home() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const initialRoom = searchParams.get("room") || "";

  const [inMeeting, setInMeeting] = useState(false);
  const [token, setToken] = useState("");
  const [roomName, setRoomName] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [isModerator, setIsModerator] = useState(false);
  const [meetingId, setMeetingId] = useState("");

  const handleJoin = React.useCallback(async (room: string, user: string) => {
    try {
      setRoomName(room);
      setUserName(user);
      setError("");
      
      const resp = await fetch(
        `/api/token?room=${encodeURIComponent(room)}&username=${encodeURIComponent(user)}`
      );
      
      if (!resp.ok) {
        throw new Error(`Server error: ${resp.status}`);
      }

      const text = await resp.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch (err) {
        console.error("Invalid JSON response from server:", text);
        throw new Error("Server returned an invalid response. Please check the logs.");
      }
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setToken(data.token);
      setIsModerator(!!data.isModerator);
      setMeetingId(data.meetingId || "");
      setInMeeting(true);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to join meeting");
    }
  }, []);

  const handleLeave = () => {
    setInMeeting(false);
    setToken("");
    setMeetingId("");
  };

  if (status === "loading") {
    return (
      <div className="loading-full">
        <div className="spinner" />
        <style jsx>{`
          .loading-full { height: 100vh; display: flex; align-items: center; justify-content: center; background: #0a0f0a; }
          .spinner { width: 40px; height: 40px; border: 3px solid rgba(34, 197, 94, 0.1); border-top: 3px solid #22c55e; border-radius: 50%; animation: spin 1s linear infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="auth-container">
        <div className="auth-card glass">
          <div className="auth-header">
            <div className="logo">Office <span>Meet</span></div>
            <p>Stabil, Cepat & Internal Kantor</p>
          </div>
          <div className="auth-content">
            <h2>Welcome Back</h2>
            <p>Silakan masuk menggunakan akun Google kantor Anda untuk mulai atau bergabung dalam pertemuan.</p>
            <button onClick={() => signIn("google")} className="google-btn">
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Login with Google Account
            </button>
          </div>
        </div>
        <style jsx>{`
          .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0a0f0a; padding: 2rem; }
          .auth-card { width: 100%; max-width: 420px; padding: 3rem 2rem; border: 1px solid rgba(34, 197, 94, 0.2); text-align: center; border-radius: 4px; box-shadow: 0 30px 60px rgba(0,0,0,0.5); }
          .auth-header { margin-bottom: 2.5rem; }
          .logo { font-size: 1.75rem; font-weight: 800; color: white; margin-bottom: 0.5rem; }
          .logo span { color: #22c55e; }
          .auth-header p { color: #4d7a4d; font-size: 0.8125rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700; }
          h2 { color: white; font-size: 1.5rem; margin-bottom: 0.75rem; }
          .auth-content p { color: #7aad7a; font-size: 0.9375rem; line-height: 1.5; margin-bottom: 2.5rem; }
          .google-btn { width: 100%; background: white; color: #1f2937; border: none; padding: 0.875rem; border-radius: 2px; font-weight: 700; font-size: 0.875rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.75rem; transition: transform 0.2s, box-shadow 0.2s; }
          .google-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0,0,0,0.2); }
        `}</style>
      </div>
    );
  }

  if (inMeeting) {
    return (
      <MeetingRoom
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL || ""}
        isModerator={isModerator}
        roomName={roomName}
        meetingId={meetingId}
        userName={userName}
        userEmail={session?.user?.email || ""}
        onLeave={handleLeave}
      />
    );
  }

  return (
    <main>
      <div className="user-bar">
        <div className="user-info">
          <UserIcon size={14} />
          <span>{session.user?.email}</span>
        </div>
        <button onClick={() => signOut()} className="logout-btn">
          <LogOut size={14} /> Logout
        </button>
      </div>

      <Lobby 
        onJoin={handleJoin} 
        initialRoom={initialRoom} 
        initialName={session.user?.name || ""} 
        isNameFixed={true}
      />
      {error && (
        <div className="error-toast">
          {error}
        </div>
      )}

      <style jsx>{`
        .user-bar { position: fixed; top: 1.5rem; left: 1.5rem; display: flex; align-items: center; gap: 1rem; z-index: 100; }
        .user-info { display: flex; align-items: center; gap: 0.5rem; background: rgba(34, 197, 94, 0.1); color: #22c55e; padding: 0.4rem 0.8rem; border-radius: 2px; font-size: 0.75rem; border: 1px solid rgba(34, 197, 94, 0.2); font-weight: 600; }
        .logout-btn { background: transparent; border: 1px solid rgba(220, 38, 38, 0.3); color: #fca5a5; font-size: 0.75rem; padding: 0.4rem 0.8rem; border-radius: 2px; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; transition: all 0.2s; }
        .logout-btn:hover { background: rgba(220, 38, 38, 0.1); border-color: #dc2626; color: #ef4444; }
        
        .error-toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background: #0d140d;
          color: #fca5a5;
          padding: 0.875rem 1.5rem;
          border-radius: 2px;
          border: 1px solid rgba(220, 38, 38, 0.4);
          border-left: 3px solid #dc2626;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
          animation: slideIn 0.3s ease;
          font-size: 0.875rem;
          max-width: 360px;
        }

        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </main>
  );
}
