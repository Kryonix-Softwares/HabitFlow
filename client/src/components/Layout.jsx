
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  Activity,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  LayoutDashboard,
  Menu,
  Target,
  UserRound,
  Shield,
  LogOut,
  X,
  Zap,
} from "lucide-react";

import { useAuth } from "../AuthContext";
import NotificationBell from "./NotificationBell";

const userLinks = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/tasks", "Tasks & Calendar", CalendarDays],
  ["/today", "Today's habits", CalendarCheck],
  ["/habits", "My habits", Activity],
  ["/reports", "Reports", BarChart3],
  ["/goals", "Goals", Target],
];

export default function Layout() {
  const [open, setOpen] = useState(false);

  const { user, logout } = useAuth();
  const nav = useNavigate();

  const links =
    user?.role === "admin"
      ? [
          ["/admin", "Admin dashboard", Shield],
          ["/profile", "My profile", UserRound],
        ]
      : userLinks;

  const exit = () => {
    logout();
    nav("/login");
  };

  return (
    <div className="shell">
      {/* MOBILE SIDEBAR BACKDROP */}
      {open && (
        <button
          className="backdrop"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-icon">
            <Zap size={18} fill="currentColor" />
          </span>

          habitflow

          <button
            className="close-menu icon-btn"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <X />
          </button>
        </div>

        <p className="nav-caption">WORKSPACE</p>

        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? "selected" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="side-bottom">
          <div className="quote-card">
            <Zap size={16} />
            <b>Small steps add up.</b>
            <p>
              Consistency beats intensity. Keep showing up.
            </p>
          </div>

          <button
            className="profile-row"
            onClick={() => {
              setOpen(false);
              nav("/profile");
            }}
          >
            <span className="avatar">
              {user?.name?.slice(0, 2).toUpperCase() || "HF"}
            </span>

            <span>
              <b>{user?.name || "Your profile"}</b>

              <small>
                {user?.role === "admin"
                  ? "Administrator"
                  : "Personal workspace"}
              </small>
            </span>
          </button>

          <button className="logout-btn" onClick={exit}>
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <header className="topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

          <span className="crumb">
            HabitFlow <i>/</i>{" "}
            <b>
              {user?.role === "admin"
                ? "Admin workspace"
                : "My workspace"}
            </b>
          </span>

          <div className="top-actions">
            <NotificationBell />

            <button
              className="top-user"
              onClick={() => nav("/profile")}
            >
              <span className="avatar small">
                {user?.name?.slice(0, 2).toUpperCase() || "HF"}
              </span>

              <span>{user?.name}</span>
            </button>
          </div>
        </header>

        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
