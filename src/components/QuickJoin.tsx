"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";

export default function QuickJoin() {
  const [roomId, setRoomId] = useState("");
  const router = useRouter();

  const handleJoin = () => {
    if (roomId.trim()) {
      router.push(`/?room=${encodeURIComponent(roomId.trim())}`);
    }
  };

  return (
    <section className="quick-join glass" style={{ 
      padding: '1.5rem', 
      borderRadius: '2px', 
      alignSelf: 'start',
      border: '1px solid rgba(34, 197, 94, 0.15)',
      background: '#111811'
    }}>
      <h2 style={{ 
        fontSize: '1rem', 
        marginBottom: '0.75rem', 
        color: 'white',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      }}>
        Quick Join
      </h2>
      <p style={{ 
        color: '#7aad7a', 
        fontSize: '0.8125rem', 
        marginBottom: '1.25rem' 
      }}>
        Enter a room ID to join an ongoing meeting.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ position: 'relative' }}>
          <Zap size={14} style={{ 
            position: 'absolute', 
            left: '0.875rem', 
            top: '50%', 
            transform: 'translateY(-50%)', 
            color: '#22c55e',
            opacity: 0.7
          }} />
          <input 
            type="text" 
            placeholder="Room ID (e.g. 123456)" 
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            style={{ 
              width: '100%',
              padding: '0.75rem 0.875rem 0.75rem 2.5rem', 
              background: '#0a0f0a', 
              border: '1px solid rgba(34, 197, 94, 0.2)', 
              borderRadius: '2px', 
              color: 'white',
              fontSize: '0.875rem',
              outline: 'none'
            }}
          />
        </div>
        <button 
          className="btn btn-primary"
          onClick={handleJoin}
          style={{ width: '100%', height: '2.75rem' }}
        >
          Join Meeting
        </button>
      </div>
    </section>
  );
}
