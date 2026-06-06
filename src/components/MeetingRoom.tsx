"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  RoomContext,
  VideoConference,
  RoomAudioRenderer,
  useParticipants,
} from "@livekit/components-react";
import { Room, RoomEvent, RoomOptions, DataPacket_Kind, RemoteParticipant } from "livekit-client";
import { MicOff, Shield, Circle, Loader2, Sparkles, X, ClipboardList, Download } from "lucide-react";
import "@livekit/components-styles";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface MeetingRoomProps {
  token: string;
  serverUrl: string;
  isModerator?: boolean;
  roomName: string;
  meetingId?: string;
  userName: string;
  userEmail?: string;
  onLeave: () => void;
}

export default function MeetingRoom({ 
  token, 
  serverUrl, 
  isModerator, 
  roomName,
  meetingId,
  userName,
  userEmail,
  onLeave 
}: MeetingRoomProps) {
  const [room] = useState<Room>(() => new Room({
    adaptiveStream: true,
    dynacast: true,
    audioCaptureDefaults: {
      autoGainControl: true,
      echoCancellation: true,
      noiseSuppression: true,
      channelCount: 1,
      sampleRate: 48000,
    },
  } satisfies RoomOptions));

  const [connected, setConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [summaryData, setSummaryData] = useState<{summary: string, actionItems: string[]} | null>(null);
  const [attendanceId, setAttendanceId] = useState<string | null>(null);
  const connectingRef = useRef(false);

  useEffect(() => {
    if (!token || !serverUrl || connectingRef.current) return;

    connectingRef.current = true;

    const handleDisconnected = () => {
      console.log("Disconnected from room");
      setConnected(false);
      
      // Update attendance leave time
      if (attendanceId) {
        fetch("/api/attendance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attendanceId }),
        }).catch(console.error);
      }
      
      onLeave();
    };

    // Listener for remote mute commands
    const decoder = new TextDecoder();
    const handleData = (payload: Uint8Array) => {
      try {
        const str = decoder.decode(payload);
        const data = JSON.parse(str);
        if (data.action === "mute-mic") {
          console.log("🔇 Remote mute command received");
          room.localParticipant.setMicrophoneEnabled(false);
        }
        if (data.action === "recording-started") {
          setIsRecording(true);
        }
        if (data.action === "recording-stopped") {
          setIsRecording(false);
        }
      } catch (e) {}
    };

    room.on(RoomEvent.Disconnected, handleDisconnected);
    room.on(RoomEvent.DataReceived, handleData);

    room.connect(serverUrl, token)
      .then(async () => {
        console.log("✅ Connected to LiveKit room. Moderator:", isModerator);
        setConnected(true);

        // Record attendance join
        if (meetingId) {
          try {
            const resp = await fetch("/api/attendance", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ meetingId, userName, userEmail }),
            });
            if (resp.ok) {
              const data = await resp.json();
              setAttendanceId(data.attendanceId);
            }
          } catch (error) {
            console.error("Failed to record attendance join:", error);
          }
        }
      })
      .catch((err) => {
        console.error("❌ Failed to connect:", err);
        connectingRef.current = false;
      });

    return () => {
      room.off(RoomEvent.Disconnected, handleDisconnected);
      room.off(RoomEvent.DataReceived, handleData);
      if (room.state === "connected") {
        room.disconnect().catch(() => {});
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, serverUrl, meetingId]);

  if (!connected) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Menghubungkan ke room…</p>
        <style jsx>{`
          .loading-screen {
            background: #0a0f0a;
            height: 100vh;
            width: 100vw;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #22c55e;
            font-size: 1.1rem;
            gap: 1.5rem;
            flex-direction: column;
          }
          .spinner {
            width: 48px;
            height: 48px;
            border: 3px solid rgba(34, 197, 94, 0.1);
            border-top: 3px solid #22c55e;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ background: "#0a0f0a", height: "100vh", width: "100vw", position: "relative" }}>
      <RoomContext.Provider value={room}>
        <div data-lk-theme="default" style={{ height: "100vh" }}>
          <VideoConference />
          <RoomAudioRenderer />
        </div>
        
        {isRecording && (
          <div className="recording-badge">
            <Circle size={12} fill="#ef4444" color="#ef4444" className="rec-icon" />
            REC
          </div>
        )}

        {isModerator && (
          <ModeratorOverlay 
            room={room} 
            roomName={roomName} 
            meetingId={meetingId} 
            isRecording={isRecording}
            setIsRecording={setIsRecording}
            onSummaryGenerated={setSummaryData}
          />
        )}

        {summaryData && (
          <div className="summary-modal-overlay">
            <div className="summary-modal glass">
              <div className="modal-header">
                <h3><Sparkles size={18} /> AI Meeting Insight</h3>
                <button onClick={() => setSummaryData(null)}><X size={20} /></button>
              </div>
              <div className="modal-content">
                <section>
                  <h4>Summary</h4>
                  <p>{summaryData.summary}</p>
                </section>
                <section>
                  <h4>Action Items</h4>
                  <ul>
                    {summaryData.actionItems.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        )}

        <style jsx>{`
          .recording-badge {
            position: fixed;
            top: 1.25rem;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.6);
            color: #ef4444;
            padding: 0.4rem 0.8rem;
            border-radius: 4px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.75rem;
            font-weight: 800;
            letter-spacing: 0.1em;
            border: 1px solid rgba(239, 68, 68, 0.3);
            z-index: 100;
            backdrop-filter: blur(8px);
          }
          .rec-icon {
            animation: blink 1s infinite;
          }
          @keyframes blink {
            0% { opacity: 1; }
            50% { opacity: 0.3; }
            100% { opacity: 1; }
          }
          .summary-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.7);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(4px);
            padding: 1.5rem;
          }
          .summary-modal {
            width: 100%;
            max-width: 500px;
            background: #0d140d;
            border: 1px solid rgba(34, 197, 94, 0.3);
            border-radius: 4px;
            overflow: hidden;
            box-shadow: 0 20px 50px rgba(0,0,0,0.6);
          }
          .modal-header {
            padding: 1.25rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid rgba(34, 197, 94, 0.1);
          }
          .modal-header h3 {
            margin: 0;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            color: #22c55e;
            font-size: 1rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .modal-header button {
            background: transparent;
            border: none;
            color: #4d7a4d;
            cursor: pointer;
            transition: color 0.2s;
          }
          .modal-header button:hover { color: #22c55e; }
          .modal-content {
            padding: 1.5rem;
            max-height: 70vh;
            overflow-y: auto;
          }
          .modal-content h4 {
            color: #7aad7a;
            font-size: 0.75rem;
            text-transform: uppercase;
            margin: 0 0 0.75rem 0;
          }
          .modal-content section { margin-bottom: 1.5rem; }
          .modal-content p {
            color: #f0fff0;
            line-height: 1.6;
            font-size: 0.9375rem;
            margin: 0;
          }
          .modal-content ul {
            margin: 0;
            padding-left: 1.25rem;
            color: #f0fff0;
            font-size: 0.9375rem;
          }
          .modal-content li { margin-bottom: 0.5rem; }
        `}</style>
      </RoomContext.Provider>
    </div>
  );
}

function ModeratorOverlay({ 
  room, 
  roomName, 
  meetingId, 
  isRecording, 
  setIsRecording,
  onSummaryGenerated
}: { 
  room: Room; 
  roomName: string; 
  meetingId?: string;
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;
  onSummaryGenerated: (data: any) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const participants = useParticipants();
  const encoder = new TextEncoder();

  const generateAISummary = async () => {
    setAiLoading(true);
    try {
      // For now, we use dummy transcript data.
      // In a real app, you could fetch this from Chat or a Transcription service.
      const resp = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          roomName, 
          meetingId,
          transcript: "Dummy transcript data for the meeting discussion..." 
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        onSummaryGenerated(data);
      }
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setAiLoading(false);
    }
  };

  const toggleRecording = async () => {
    setLoading(true);
    try {
      const action = isRecording ? "stop" : "start";
      const resp = await fetch("/api/recording", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomName, action, meetingId }),
      });

      if (resp.ok) {
        setIsRecording(!isRecording);
        const data = JSON.stringify({ action: isRecording ? "recording-stopped" : "recording-started" });
        room.localParticipant.publishData(encoder.encode(data), { reliable: true });
      } else {
        const err = await resp.json();
        alert(err.error || "Failed to toggle recording");
      }
    } catch (error) {
      console.error("Recording error:", error);
      alert("An error occurred while toggling recording");
    } finally {
      setLoading(false);
    }
  };

  const [attLoading, setAttLoading] = useState(false);

  const exportAttendance = async () => {
    if (!meetingId) return;
    setAttLoading(true);
    try {
      const resp = await fetch(`/api/attendance?meetingId=${meetingId}`);
      if (resp.ok) {
        const { attendances } = await resp.json();
        
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text("Daftar Hadir Meeting", 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Room: ${roomName}`, 14, 30);
        doc.text(`Tanggal: ${new Date().toLocaleDateString("id-ID")}`, 14, 36);

        autoTable(doc, {
          startY: 45,
          head: [['No', 'Nama Peserta', 'Email', 'Jam Masuk', 'Jam Keluar']],
          body: attendances.map((a: any, i: number) => [
            i + 1,
            a.userName,
            a.userEmail || "-",
            new Date(a.joinTime).toLocaleTimeString("id-ID"),
            a.leaveTime ? new Date(a.leaveTime).toLocaleTimeString("id-ID") : "Masih di Room"
          ]),
          headStyles: { fillColor: [34, 197, 94] },
          theme: 'striped'
        });

        doc.save(`Daftar_Hadir_${roomName}_${Date.now()}.pdf`);
      }
    } catch (error) {
      console.error("Failed to export attendance:", error);
      alert("Gagal mengekspor daftar hadir");
    } finally {
      setAttLoading(false);
    }
  };

  const muteParticipant = (participant: RemoteParticipant) => {
    const data = JSON.stringify({ action: "mute-mic" });
    const payload = encoder.encode(data);
    
    room.localParticipant.publishData(payload, {
      reliable: true,
      destinationIdentities: [participant.identity]
    });
  };

  return (
    <div className="mod-overlay">
      <button className="mod-toggle" onClick={() => setIsOpen(!isOpen)}>
        <Shield size={18} /> {isOpen ? "Close Panel" : "Moderator"}
      </button>

      {isOpen && (
        <div className="mod-panel glass">
          <h3>Moderator Controls</h3>
          
          <div className="section">
            <h4>Meeting Actions</h4>
            <div className="btn-group">
              <button 
                className={`rec-btn ${isRecording ? 'active' : ''}`} 
                onClick={toggleRecording}
                disabled={loading}
              >
                {loading ? <Loader2 size={16} className="spin" /> : <Circle size={16} fill={isRecording ? "#ef4444" : "transparent"} />}
                {isRecording ? "Stop REC" : "Start REC"}
              </button>
              
              <button 
                className="ai-btn" 
                onClick={generateAISummary}
                disabled={aiLoading}
              >
                {aiLoading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                AI Summary
              </button>
            </div>
            
            <button 
              className="attendance-btn" 
              onClick={exportAttendance}
              disabled={attLoading}
            >
              {attLoading ? <Loader2 size={16} className="spin" /> : <ClipboardList size={16} />}
              Export Daftar Hadir (PDF)
            </button>
          </div>

          <div className="section">
            <h4>Participants ({participants.filter(p => !p.isLocal).length})</h4>
            <div className="participant-list">
              {participants.filter(p => !p.isLocal).length === 0 ? (
                <p className="empty">No participants yet</p>
              ) : (
                participants.filter(p => !p.isLocal).map((p) => (
                  <div key={p.sid} className="p-item">
                    <span>{p.identity}</span>
                    <button 
                      onClick={() => muteParticipant(p as RemoteParticipant)}
                      title="Mute Participant"
                      className="mute-btn"
                    >
                      <MicOff size={14} /> Mute
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .mod-overlay {
          position: fixed;
          top: 1rem;
          right: 1rem;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
        }
        .mod-toggle {
          background: #1a6b2f;
          color: white;
          border: 1px solid rgba(34, 197, 94, 0.4);
          padding: 0.6rem 1.25rem;
          border-radius: 2px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 0.8125rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: all 0.2s;
        }
        .mod-toggle:hover {
          background: #22933f;
        }
        .mod-panel {
          width: 280px;
          background: rgba(17, 24, 17, 0.95);
          border: 1px solid rgba(34, 197, 94, 0.3);
          border-radius: 2px;
          padding: 1.25rem;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          animation: slideIn 0.2s ease-out;
        }
        @keyframes slideIn {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        h3 {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #7aad7a;
          margin-bottom: 1.25rem;
          border-bottom: 1px solid rgba(34, 197, 94, 0.1);
          padding-bottom: 0.5rem;
        }
        .section { margin-bottom: 1.5rem; }
        h4 {
          font-size: 0.65rem;
          text-transform: uppercase;
          color: #4d7a4d;
          margin-bottom: 0.75rem;
          font-weight: 600;
        }
        .btn-group {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }
        .rec-btn, .ai-btn {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #22c55e;
          padding: 0.6rem 0.4rem;
          border-radius: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          cursor: pointer;
          font-weight: 700;
          font-size: 0.75rem;
          transition: all 0.2s;
        }
        .rec-btn:hover:not(:disabled), .ai-btn:hover:not(:disabled) {
          background: rgba(34, 197, 94, 0.2);
          border-color: #22c55e;
        }
        .rec-btn.active {
          background: rgba(220, 38, 38, 0.1);
          border-color: rgba(220, 38, 38, 0.4);
          color: #ef4444;
        }
        .ai-btn {
          background: rgba(168, 85, 247, 0.1);
          border-color: rgba(168, 85, 247, 0.3);
          color: #a855f7;
        }
        .ai-btn:hover:not(:disabled) {
          background: rgba(168, 85, 247, 0.2);
          border-color: #a855f7;
        }
        .attendance-btn {
          width: 100%;
          margin-top: 0.75rem;
          background: rgba(34, 197, 94, 0.05);
          border: 1px solid rgba(34, 197, 94, 0.2);
          color: #7aad7a;
          padding: 0.6rem;
          border-radius: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.75rem;
          transition: all 0.2s;
        }
        .attendance-btn:hover:not(:disabled) {
          background: rgba(34, 197, 94, 0.1);
          border-color: #22c55e;
          color: #22c55e;
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        .participant-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          max-height: 200px;
          overflow-y: auto;
        }
        .p-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem;
          background: rgba(34, 197, 94, 0.05);
          border-radius: 2px;
        }
        .p-item span {
          font-size: 0.8125rem;
          color: #f0fff0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 120px;
        }
        .mute-btn {
          background: transparent;
          border: 1px solid rgba(220, 38, 38, 0.3);
          color: #fca5a5;
          padding: 0.3rem 0.6rem;
          border-radius: 2px;
          font-size: 0.75rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.3rem;
          transition: all 0.2s;
        }
        .mute-btn:hover {
          background: rgba(220, 38, 38, 0.15);
          border-color: #ef4444;
          color: #ef4444;
        }
        .empty {
          color: #4d7a4d;
          font-size: 0.75rem;
          text-align: center;
          padding: 0.5rem 0;
        }
        @media (max-width: 640px) {
          .mod-overlay {
            top: 0.75rem;
            right: 0.75rem;
          }
          .mod-toggle {
            padding: 0.5rem 1rem;
            font-size: 0.75rem;
          }
          .mod-panel {
            width: calc(100vw - 1.5rem);
            max-width: 320px;
            max-height: 80vh;
            overflow-y: auto;
          }
        }
      `}</style>
    </div>
  );
}
