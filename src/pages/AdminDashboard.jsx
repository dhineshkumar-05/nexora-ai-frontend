import React, { useEffect, useRef, useState } from "react";
import { Users, Search, Layers, ShieldCheck, RefreshCw, AlertCircle, CalendarDays } from "lucide-react";

import { getToken } from "../utils/authutils";
import AdminSidebar from "../Components/AdminSidebar";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api/admin/dashboard";
const CATEGORIES = ["Movies", "Jobs", "Courses", "Products", "Books", "Recipes", "Music"];

// "movie" and "Movies" are treated as the same category
const toKey = (name) => (name || "general").toLowerCase().replace(/s$/, "");
const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "General");

const formatDate = (date, withTime = false) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
  });
};

// Always show all seven categories, plus any other category the API returns
const buildCategories = (list) => {
  const rows = new Map(CATEGORIES.map((name) => [toKey(name), { name, count: 0 }]));
  list.forEach((item) => {
    const key = toKey(item._id);
    const row = rows.get(key) || { name: capitalize(item._id), count: 0 };
    rows.set(key, { ...row, count: row.count + (item.count || 0) });
  });
  return [...rows.values()].sort((a, b) => b.count - a.count);
};

const CountUp = ({ value }) => {
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = current.current;
    const start = performance.now();
    let frame;

    const tick = (now) => {
      const p = reduced ? 1 : Math.min(Math.max((now - start) / 900, 0), 1);
      current.current = Math.round(from + (value - from) * (1 - (1 - p) ** 3));
      setShown(current.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return shown.toLocaleString("en-IN");
};

const Panel = ({ title, subtitle, empty, emptyText, delay, children }) => (
  <section className="admin-panel admin-reveal" style={{ animationDelay: `${delay}ms` }}>
    <div className="admin-panel-header">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
    {empty ? <div className="admin-empty-state">{emptyText}</div> : children}
  </section>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let admin = {};
  try {
    admin = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    admin = {};
  }
  const adminName = admin.username || "Administrator";

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${getToken()}` },
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load dashboard data.");
      }

      setStats(result.stats);
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const categories = buildCategories(stats?.categoryStats || []);
  const maxCount = Math.max(...categories.map((item) => item.count), 1);
  const recentUsers = (stats?.recentUsers || []).slice(0, 5);
  const recentSearches = (stats?.recentSearches || []).slice(0, 5);

  const cards = [
    { title: "Total Users", value: stats?.totalUsers, note: "Registered accounts", icon: Users, tone: "users" },
    { title: "Total Searches", value: stats?.totalSearches, note: "Browser searches recorded", icon: Search, tone: "searches" },
    { title: "Total Categories", value: CATEGORIES.length, note: "Discovery categories", icon: Layers, tone: "categories" },
    { title: "Total Admins", value: stats?.totalAdmins, note: "Administrator accounts", icon: ShieldCheck, tone: "admins" },
  ];

  return (
    <div className="admin-dashboard-layout">
      <AdminSidebar />

      <main className="admin-dashboard-main">
        <header className="admin-dashboard-header admin-reveal">
          <div>
            <h1>Welcome, {adminName}</h1>
            <p className="admin-dashboard-subtitle">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="admin-header-actions">
            <button className="admin-refresh-btn" onClick={fetchDashboardData} disabled={loading}>
              <RefreshCw size={17} className={loading ? "admin-spin" : ""} />
              <span>{loading ? "Refreshing" : "Refresh"}</span>
            </button>
            <div className="admin-header-avatar" title={admin.email || adminName}>
              {adminName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {loading && !stats && (
          <div className="admin-stats-grid" aria-label="Loading dashboard data">
            {cards.map((card) => (
              <div className="admin-skeleton" key={card.title} />
            ))}
          </div>
        )}

        {error && (
          <div className="admin-dashboard-error" role="alert">
            <AlertCircle size={20} />
            <p>{error}</p>
            <button onClick={fetchDashboardData}>Try Again</button>
          </div>
        )}

        {stats && (
          <>
            <section className="admin-stats-grid">
              {cards.map(({ title, value, note, icon: Icon, tone }, index) => (
                <div className={`admin-stat-card admin-reveal ${tone}`} style={{ animationDelay: `${index * 90}ms` }} key={title}>
                  <div className="admin-stat-icon">
                    <Icon size={21} />
                  </div>
                  <p className="admin-stat-title">{title}</p>
                  <h2>{typeof value === "number" ? <CountUp value={value} /> : "—"}</h2>
                  <span className="admin-stat-description">{note}</span>
                </div>
              ))}
            </section>

            <Panel title="Searches by category" subtitle="Recorded browser searches" delay={300}>
              <div className="admin-category-list">
                {categories.map((item, index) => (
                  <div key={item.name}>
                    <div className="admin-category-info">
                      <span>{item.name}</span>
                      <strong>{item.count.toLocaleString("en-IN")}</strong>
                    </div>
                    <div className="admin-category-track">
                      <div
                        className="admin-category-progress"
                        style={{ width: `${(item.count / maxCount) * 100}%`, animationDelay: `${400 + index * 80}ms` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Recent users" subtitle="Latest registered accounts" delay={400} empty={!recentUsers.length} emptyText="No registered users yet.">
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr><th>User</th><th>Email</th><th>Joined</th></tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="admin-table-user">
                            <div className="admin-table-avatar">{(user.username || "U").charAt(0).toUpperCase()}</div>
                            {user.username || "Unknown"}
                          </div>
                        </td>
                        <td>{user.email || "—"}</td>
                        <td>{formatDate(user.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel title="Recent search activity" subtitle="Latest captured searches" delay={500} empty={!recentSearches.length} emptyText="No searches recorded yet.">
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr><th>Search query</th><th>User</th><th>Category</th><th>Source</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {recentSearches.map((search) => (
                      <tr key={search._id}>
                        <td className="admin-search-query">{search.query || "—"}</td>
                        <td>
                          <div className="admin-search-user">
                            <span>{search.userId?.username || search.userId?.email || "Unknown user"}</span>
                            <small>{search.userId?.email || "—"}</small>
                          </div>
                        </td>
                        <td><span className="admin-category-badge">{capitalize(search.category)}</span></td>
                        <td>{search.source || "—"}</td>
                        <td>{formatDate(search.searchedAt, true)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;