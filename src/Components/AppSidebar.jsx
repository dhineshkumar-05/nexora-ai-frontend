import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/Nexora-ai-logo.png";
import {
  Home,
  Clapperboard,
  Heart,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  BookOpen,
  UtensilsCrossed,
  Music,
  History,
  Settings,
  LogOut,
} from "lucide-react";

import "./AppSidebar.css";

// One list for every page. Add a new link here and it shows everywhere.
const LINKS = [
  { label: "Dashboard", path: "/dashboard", icon: Home },
  { label: "Movies", path: "/movies", icon: Clapperboard },
  { label: "Watchlist", path: "/watchlist", icon: Heart },
  { label: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "Courses", path: "/courses", icon: GraduationCap },
  { label: "Products", path: "/products", icon: ShoppingBag },
  { label: "Books", path: "/books", icon: BookOpen },
  { label: "Recipes", path: "/recipes", icon: UtensilsCrossed },
  { label: "Music", path: "/music", icon: Music },
  { label: "Search History", path: "/history", icon: History },
  { label: "Settings", path: "/settings", icon: Settings },
];

const AppSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="app-sidebar">
      <NavLink to="/dashboard" className="app-sidebar-logo">
        <img src={logo} alt="Nexora AI Logo"  style={{width:"55px", height:"55px"}}/>
        <b>Nexora AI</b>
      </NavLink>

      <nav className="app-sidebar-nav" aria-label="Main navigation">
        {LINKS.map(({ label, path, icon: Icon }, index) => (
          <NavLink
            key={path}
            to={path}
            end
            title={label}
            style={{ "--i": index }}
            className={({ isActive }) =>
              `app-sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} />
            <span className="app-sidebar-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="app-sidebar-bottom">
        <button
          type="button"
          className="app-sidebar-logout"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={18} />
          <span className="app-sidebar-label">Logout</span>
        </button>

        <NavLink
          to="/profile"
          className="app-sidebar-profile"
          title="My Account"
        >
          <span>DK</span>
          <p>Dhinesh</p>
        </NavLink>
      </div>
    </aside>
  );
};

export default AppSidebar;