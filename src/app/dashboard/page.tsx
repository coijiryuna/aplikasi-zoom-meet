import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Calendar, Clock, Video, Plus, Users, Zap } from "lucide-react";
import Link from "next/link";
import QuickJoin from "@/components/QuickJoin";
import "./dashboard.css";

export default async function DashboardPage() {
  const session = await auth();
  const user = session?.user as any;

  const isAdmin = user?.role === "ADMIN";

  const upcomingMeetings = await db.meeting.findMany({
    where: {
      startTime: {
        gte: new Date(),
      },
      // ADMIN sees all meetings, other users only see their own
      ...(!isAdmin && { creatorId: user?.id }),
    },
    orderBy: {
      startTime: "asc",
    },
    take: 5,
    include: {
      creator: true,
    },
  });

  const totalUsers = isAdmin ? await db.user.count() : null;
  const totalMeetings = isAdmin
    ? await db.meeting.count()
    : await db.meeting.count({ where: { creatorId: user?.id } });

  return (
    <div className="dashboard-content fade-in">
      <header className="page-header">
        <div>
          <h1>Welcome, {user?.name}!</h1>
          <p>You have {upcomingMeetings.length} upcoming meetings today.</p>
        </div>
        <div className="header-actions">
          <Link href={`/?room=instant-${Math.floor(100000 + Math.random() * 900000)}`} className="btn btn-secondary">
            <Zap size={20} color="#f59e0b" /> Instant Meet
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/dashboard/meetings/new" className="btn btn-primary">
              <Plus size={20} /> Schedule Meeting
            </Link>
          )}
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Upcoming Meetings</h3>
            <Calendar size={20} color="#6366f1" />
          </div>
          <p className="value">{upcomingMeetings.length}</p>
        </div>
        <div className="stat-card glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>{isAdmin ? "Total Meetings" : "My Meetings"}</h3>
            <Video size={20} color="#22c55e" />
          </div>
          <p className="value">{totalMeetings}</p>
        </div>
        {user?.role === "ADMIN" && (
          <div className="stat-card glass">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Total Users</h3>
              <Users size={20} color="#a855f7" />
            </div>
            <p className="value">{totalUsers}</p>
          </div>
        )}
      </section>

      <div className="dashboard-grid">
        <section className="upcoming-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2>Upcoming Meetings</h2>
            <Link href="/dashboard/meetings" style={{ fontSize: '0.875rem', color: '#6366f1' }}>View all</Link>
          </div>
          <div className="meetings-list">
            {upcomingMeetings.length === 0 ? (
              <div className="empty-state glass">
                <Calendar size={48} color="#27272a" />
                <p>No upcoming meetings found.</p>
              </div>
            ) : (
              upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="meeting-card glass">
                  <div className="meeting-info">
                    <h3>{meeting.title}</h3>
                    <div className="meta">
                      <span>
                        <Clock size={16} /> {new Date(meeting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>
                        <Video size={16} /> {meeting.roomName}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/?room=${meeting.roomName}`}
                    className="btn btn-secondary join-btn"
                  >
                    Join
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>

        <QuickJoin />
      </div>
    </div>
  );
}
