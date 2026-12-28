import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Activity,
  ChartColumn,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import logo from "../assets/Nexora-ai-logo.png";
import { clearAuth } from "../utils/authUtils";
import "./AdminSidebar.css";

// Add `ready: true` to an item once its page and route exist.
const navigationItems = [
  {
    title: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
    ready: true,
  },
  {
    title: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Search Activity",
    path: "/admin/search-activity",
    icon: Activity,
  },
  {
    title: "Analytics",
    path: "/admin/analytics",
    icon: ChartColumn,
  },
];

const AdminSidebar = () => {
  const navigate = useNavigate();

  // Get admin details from localStorage
  let admin = {};

  try {
    admin = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    admin = {};
  }

  const adminName =
    admin.username || admin.name || admin.email || "Administrator";

  const adminInitials = adminName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div className="admin-sidebar-logo">
        <img src={logo} alt="Nexora AI Logo" />
        <div>
          <h2>Nexora AI</h2>
          <span>Admin Panel</span>
        </div>
      </div>

      {/* Admin Badge */}
      <div className="admin-sidebar-badge">
        <ShieldCheck size={17} />
        <span>Administrator</span>
      </div>

      {/* Navigation */}
      <div className="admin-sidebar-section">
        <p className="admin-sidebar-heading">MAIN MENU</p>

        <nav className="admin-sidebar-nav">
          {navigationItems
            .filter((item) => item.ready)
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  aria-label={item.title}
                  className={({ isActive }) =>
                    `admin-sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={2} />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
        </nav>
      </div>

      {/* Bottom Profile */}
      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-profile">
          <div className="admin-profile-avatar">{adminInitials}</div>

          <div className="admin-profile-details">
            <h4>{adminName}</h4>
            <span>Admin Account</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={handleLogout}
          aria-label="Logout"
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;