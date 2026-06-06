import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Calendar, Plus, Video, Search } from "lucide-react";
import Link from "next/link";
import "../dashboard.css";

export default async function MeetingsPage() {
  const session = await auth();
  const user = session?.user as any;
  const isAdmin = user?.role === "ADMIN";

  // ADMIN sees all meetings, other users only see their own
  const meetings = await db.meeting.findMany({
    where: isAdmin ? {} : { creatorId: user?.id },
    orderBy: {
      startTime: "desc",
    },
    include: {
      creator: true,
    },
  });

  const getStatus = (start: Date, end: Date) => {
    const now = new Date();
    if (now >= start && now <= end) return "LIVE";
    if (now < start) return "UPCOMING";
    return "PAST";
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "LIVE": return "status-live";
      case "UPCOMING": return "status-upcoming";
      case "PAST": return "status-past";
      default: return "";
    }
  };

  return (
    <div className="meetings-list-content fade-in">
      <header className="page-header">
        <div>
          <h1>{isAdmin ? "Meetings Management" : "My Meetings"}</h1>
          <p>
            {isAdmin
              ? "View and manage all scheduled video conferences."
              : "View and manage meetings you have scheduled."}
          </p>
        </div>
        {isAdmin && (
          <Link href="/dashboard/meetings/new" className="btn btn-primary">
            <Plus size={18} /> Schedule Meeting
          </Link>
        )}
      </header>

      {/* Search bar */}
      <div style={{
        marginBottom: '1.5rem',
        display: 'flex',
        gap: '0.75rem',
        padding: '1rem',
        background: '#0d140d',
        border: '1px solid rgba(34, 197, 94, 0.15)',
        borderRadius: '2px',
      }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} style={{
            position: 'absolute',
            left: '0.875rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#4d7a4d',
          }} />
          <input
            type="text"
            placeholder="Search meetings..."
            style={{
              width: '100%',
              padding: '0.625rem 0.875rem 0.625rem 2.5rem',
              background: '#0a0f0a',
              border: '1px solid rgba(34, 197, 94, 0.15)',
              borderRadius: '2px',
              color: 'white',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
        </div>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0 1rem',
          background: '#0a0f0a',
          border: '1px solid rgba(34, 197, 94, 0.15)',
          borderRadius: '2px',
          color: '#7aad7a',
          fontSize: '0.8125rem',
          fontWeight: 600,
          letterSpacing: '0.04em',
        }}>
          <Calendar size={15} />
          {meetings.length} total
        </span>
      </div>

      <div className="meetings-table-container glass">
        <table className="meetings-table">
          <thead>
            <tr>
              <th>TITLE</th>
              {/* Only ADMIN can see who created each meeting */}
              {isAdmin && <th>CREATOR</th>}
              <th>DATE &amp; TIME</th>
              <th>ROOM ID</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {meetings.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} style={{ textAlign: 'center', padding: '4rem', color: '#4d7a4d' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                    <Calendar size={36} color="#1a6b2f" />
                    <span>No meetings found.</span>
                    {isAdmin && (
                      <Link href="/dashboard/meetings/new" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                        <Plus size={16} /> Create First Meeting
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              meetings.map((meeting) => {
                const status = getStatus(meeting.startTime, meeting.endTime);
                return (
                  <tr key={meeting.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#f0fff0' }}>{meeting.title}</div>
                      {meeting.description && (
                        <div style={{ fontSize: '0.8rem', color: '#4d7a4d', marginTop: '0.2rem' }}>
                          {meeting.description}
                        </div>
                      )}
                    </td>
                    {isAdmin && (
                      <td style={{ color: '#7aad7a', fontSize: '0.875rem' }}>
                        {meeting.creator.name}
                      </td>
                    )}
                    <td>
                      <div style={{ color: '#c8e6c8', fontSize: '0.875rem' }}>
                        {new Date(meeting.startTime).toLocaleDateString("id-ID", {
                          day: "2-digit", month: "short", year: "numeric"
                        })}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#4d7a4d', marginTop: '0.15rem' }}>
                        {new Date(meeting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {" – "}
                        {new Date(meeting.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td>
                      <code style={{
                        background: 'rgba(34, 197, 94, 0.08)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '2px',
                        fontSize: '0.8125rem',
                        color: '#22c55e',
                        border: '1px solid rgba(34, 197, 94, 0.2)',
                        letterSpacing: '0.05em',
                      }}>
                        {meeting.roomName}
                      </code>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(status)}`}>
                        {status}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/?room=${meeting.roomName}`}
                        className="btn btn-secondary"
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                      >
                        <Video size={15} /> Join
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
