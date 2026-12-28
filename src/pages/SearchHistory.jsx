import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  ExternalLink,
  RefreshCw,
  History,
  Trash2,
  Film,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  BookOpen,
  UtensilsCrossed,
  Music,
  Layers,
  Menu,
  X,
} from "lucide-react";
import "./SearchHistory.css";

const API_URL = "http://localhost:5000/api/search/history";

const categories = [
  { id: "all", label: "All", icon: Layers },
  { id: "movies", label: "Movies", icon: Film },
  { id: "jobs", label: "Jobs", icon: BriefcaseBusiness },
  { id: "courses", label: "Courses", icon: GraduationCap },
  { id: "products", label: "Products", icon: ShoppingBag },
  { id: "books", label: "Books", icon: BookOpen },
  { id: "recipes", label: "Recipes", icon: UtensilsCrossed },
  { id: "music", label: "Music", icon: Music },
  { id: "general", label: "General", icon: Search },
];

// Number that counts up when it appears or changes
const CountUp = ({ value }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      setDisplay(value);
      return;
    }

    let frame;
    const start = performance.now();
    const duration = 800;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{display}</>;
};

const SearchHistory = () => {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  // Burger menu (category list)
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Animation state: cards that are playing their "slide out" animation
  const [removingIds, setRemovingIds] = useState([]);
  const [wiping, setWiping] = useState(false);

  // Fetch search history
  const fetchSearchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your search history.");
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load search history.");
      }

      setSearches(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchHistory();
  }, []);

  // Close the menu when clicking outside it or pressing Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    const counts = {
      all: searches.length,
      movies: 0,
      jobs: 0,
      courses: 0,
      products: 0,
      books: 0,
      recipes: 0,
      music: 0,
      general: 0,
    };

    searches.forEach((item) => {
      const category = item.category || "general";

      if (counts[category] !== undefined) {
        counts[category]++;
      }
    });

    return counts;
  }, [searches]);

  // Filter searches by category and search text
  const filteredSearches = useMemo(() => {
    return searches.filter((item) => {
      const matchesCategory =
        activeCategory === "all" ||
        (item.category || "general") === activeCategory;

      const matchesSearch = (item.query || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [searches, activeCategory, searchTerm]);

  // Delete individual search (the card slides out, then is removed)
  const handleDeleteSearch = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this search?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete search.");
      }

      setRemovingIds((previous) => [...previous, id]);

      setTimeout(() => {
        setSearches((previous) => previous.filter((item) => item._id !== id));
        setRemovingIds((previous) => previous.filter((item) => item !== id));
      }, 380);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Clear all search history (all cards slide out together)
  const handleClearHistory = async () => {
    if (searches.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete ALL your search history? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      setClearing(true);

      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to clear search history.");
      }

      setWiping(true);

      setTimeout(() => {
        setSearches([]);
        setSearchTerm("");
        setActiveCategory("all");
        setWiping(false);
      }, 450);
    } catch (err) {
      alert(err.message);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="history-page">
      {/* Animated background orbs */}
      <span className="history-orb history-orb-1" aria-hidden="true" />
      <span className="history-orb history-orb-2" aria-hidden="true" />

      <div className="history-container">
        {/* Topbar */}
        <div className="history-topbar">
          <Link to="/dashboard" className="history-back">
            <ArrowLeft size={18} />
            Dashboard
          </Link>

          <div className="history-top-actions">
            <button
              className="history-refresh"
              onClick={fetchSearchHistory}
              disabled={loading || clearing}
            >
              <RefreshCw size={17} className={loading ? "spin-icon" : ""} />
              Refresh
            </button>

            <button
              className="history-clear-btn"
              onClick={handleClearHistory}
              disabled={searches.length === 0 || clearing || loading}
            >
              <Trash2 size={17} />
              {clearing ? "Clearing..." : "Clear All"}
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="history-header">
          <div className="history-icon">
            <History size={30}  style={{marginTop:"10px",
            }}/>
          </div>

          <div className="history-total">
            <span className="history-total-label">Total Searches</span>
            <span className="history-total-number">
              <CountUp value={searches.length} />
            </span>
          </div>

          <h1>Search History</h1>

          <p>
            Explore and manage all your browser searches collected by Nexora AI.
          </p>
        </div>

        {/* Search bar (full length) with burger menu at the end */}
        <div className="history-search-row" ref={menuRef}>
          <div className="history-search-box">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search your history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <button
              type="button"
              className={`history-menu-btn ${menuOpen ? "open" : ""}`}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Filter by category"
              aria-haspopup="true"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
              {activeCategory !== "all" && !menuOpen && (
                <span className="history-menu-dot" aria-hidden="true" />
              )}
            </button>
          </div>

          {menuOpen && (
            <div className="history-menu" role="menu">
              {categories.map((category) => {
                const Icon = category.icon;

                return (
                  <button
                    key={category.id}
                    type="button"
                    role="menuitem"
                    className={`history-menu-item ${
                      activeCategory === category.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setActiveCategory(category.id);
                      setMenuOpen(false);
                    }}
                  >
                    <Icon size={17} />
                    <span className="history-menu-label">
                      {category.label}
                    </span>
                    <span className="category-count">
                      {categoryCounts[category.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="history-list" aria-busy="true" aria-live="polite">
            {[0, 1, 2, 3].map((index) => (
              <div
                className="history-card history-skeleton"
                key={index}
                style={{ "--i": index }}
              >
                <div className="skeleton-block skeleton-icon" />
                <div className="history-card-content">
                  <div className="skeleton-block skeleton-line" />
                  <div className="skeleton-block skeleton-line short" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="history-message history-error">
            <p>{error}</p>
            <button onClick={fetchSearchHistory}>Try Again</button>
          </div>
        ) : filteredSearches.length === 0 ? (
          <div className="history-message">
            <History size={35} />

            <p>
              {searches.length === 0
                ? "No browser searches found yet."
                : searchTerm
                ? "No matching searches found."
                : `No ${activeCategory === "all" ? "" : activeCategory} searches found.`}
            </p>
          </div>
        ) : (
          // key replays the card entrance when the category changes
          <div className="history-list" key={activeCategory}>
            {filteredSearches.map((item, index) => (
              <div
                className={`history-card ${
                  wiping || removingIds.includes(item._id) ? "removing" : ""
                }`}
                key={item._id}
                style={{ "--i": Math.min(index, 10) }}
              >
                <div className="history-card-icon">
                  <Search size={20} />
                </div>

                <div className="history-card-content">
                  <h3>{item.query}</h3>

                  <p>
                    {item.source || "Google"}
                    {" · "}
                    {item.searchedAt
                      ? new Date(item.searchedAt).toLocaleString()
                      : "Date unavailable"}
                  </p>

                  <span>Category: {item.category || "general"}</span>
                </div>

                <div className="history-card-actions">
                  {item.pageUrl && (
                    <a
                      href={item.pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="history-open-link"
                      title="Open original search"
                    >
                      <ExternalLink size={18} />
                    </a>
                  )}

                  <button
                    className="history-delete-btn"
                    onClick={() => handleDeleteSearch(item._id)}
                    disabled={deletingId === item._id}
                    title="Delete this search"
                  >
                    {deletingId === item._id ? (
                      <RefreshCw size={18} className="spin-icon" />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchHistory;