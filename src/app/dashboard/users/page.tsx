import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { UserPlus, Shield, Mail, Calendar as CalendarIcon, MoreVertical } from "lucide-react";
import "../dashboard.css";

export default async function UsersPage() {
  const session = await auth();
  const currentUser = session?.user as any;

  if (currentUser?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await db.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="users-page-content fade-in">
      <header className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Manage system users and their permissions.</p>
        </div>
        <button className="btn btn-primary">
          <UserPlus size={18} /> Add New User
        </button>
      </header>

      <div className="meetings-table-container glass">
        <table className="meetings-table">
          <thead>
            <tr>
              <th>USER</th>
              <th>EMAIL</th>
              <th>ROLE</th>
              <th>JOINED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ 
                      width: '36px', 
                      height: '36px', 
                      borderRadius: '2px', 
                      background: 'rgba(34, 197, 94, 0.15)', 
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontWeight: 800,
                      color: '#22c55e',
                      fontSize: '0.875rem'
                    }}>
                      {user.name?.[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#f0fff0', fontSize: '0.9375rem' }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#4d7a4d' }}>ID: {user.id.substring(0, 8)}...</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#c8e6c8', fontSize: '0.875rem' }}>
                    <Mail size={14} style={{ color: '#4d7a4d' }} />
                    {user.email}
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${user.role === 'ADMIN' ? 'status-live' : 'status-upcoming'}`}>
                    <Shield size={12} style={{ marginRight: '6px' }} />
                    {user.role}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#c8e6c8', fontSize: '0.875rem' }}>
                    <CalendarIcon size={14} style={{ color: '#4d7a4d' }} />
                    {new Date(user.createdAt).toLocaleDateString("id-ID", {
                      day: "2-digit", month: "short", year: "numeric"
                    })}
                  </div>
                </td>
                <td>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '2px' }}>
                    <MoreVertical size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
