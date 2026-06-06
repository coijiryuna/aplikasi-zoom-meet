"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, Users, LogOut, Video, Menu, X } from "lucide-react";

interface SidebarProps {
  user: {
    name: string;
    role: string;
  };
  logoutAction: () => Promise<void>;
}

export default function Sidebar({ user, logoutAction }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close sidebar on window resize if desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setIsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="mobile-topbar glass">
        <div className="logo">
          <Video size={24} color="#22c55e" />
          <span>Office<span>Meet</span></span>
        </div>
        <button 
          className="menu-toggle" 
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="sidebar-backdrop" 
          onClick={() => setIsOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar glass ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <Video size={28} color="#22c55e" />
            <span>Office<span>Meet</span></span>
          </div>
          <button 
            className="close-sidebar" 
            onClick={() => setIsOpen(false)}
            aria-label="Close Menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="nav-menu">
          <Link 
            href="/dashboard" 
            className={`nav-item ${pathname === "/dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link 
            href="/dashboard/meetings" 
            className={`nav-item ${pathname.startsWith("/dashboard/meetings") ? "active" : ""}`}
          >
            <Calendar size={20} /> Meetings
          </Link>
          {user.role === "ADMIN" && (
            <Link 
              href="/dashboard/users" 
              className={`nav-item ${pathname.startsWith("/dashboard/users") ? "active" : ""}`}
            >
              <Users size={20} /> Users
            </Link>
          )}
        </nav>

        <div className="user-profile">
          <div className="user-info">
            <p className="name">{user.name}</p>
            <p className="role">{user.role}</p>
          </div>
          <form action={logoutAction}>
            <button className="logout-btn" title="Log Out">
              <LogOut size={20} />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
