import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/Nexora-ai-logo.png";
import welcomeBanner from "../assets/welcome-banner.jpg";

import ExtensionGate from "../Components/ExtensionGate";
import RecentSearchCarousel from "../Components/RecentSearchCarousel";
import InfoPopup from "../Components/InfoPopup";

import {
  Clapperboard,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  BookOpen,
  UtensilsCrossed,
  Music,
  Search,
  Bell,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  Compass,
  Puzzle,
  Copy,
  RefreshCw,
  CheckCheck,
  Check,
  ArrowUp,
  Heart,
} from "lucide-react";

import { FaLinkedin, FaGithub, FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import AppSidebar from "../Components/AppSidebar";
import "./DashBoard.css";
import "./CategoryCards.css";

const SEARCH_WORDS = [
  "movies",
  "jobs",
  "courses",
  "products",
  "books",
  "recipes",
  "music",
];

/* ---------- Footer data ---------- */
// Social links
const footerSocials = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/dhinesh-kumar-p-9221772a2/",
    icon: FaLinkedin,
    brand: "#2f80ed",
    external: true,
  },
  {
    name: "GitHub",
    href: "https://github.com/dhineshkumar-05",
    icon: FaGithub,
    brand: "#e5e7eb",
    external: true,
  },
  {
    name: "Email",
    href: "mailto:dhineshkumar09092005@gmail.com?subject=Hello%20Nexora%20AI",
    icon: MdEmail,
    brand: "#f87171",
    external: false,
  },
  {
    name: "WhatsApp",
    // wa.me format: country code + number, digits only (e.g. 919876543210)
    href: "https://wa.me/916380899450?text=Hello%20Nexora%20AI",
    icon: FaWhatsapp,
    brand: "#25d366",
    external: true,
  },
];

// Each id opens the matching content in InfoPopup
const footerLinks = [
  { label: "About Us", id: "about" },
  { label: "Contact Us", id: "contact" },
  { label: "Privacy Policy", id: "privacy" },
  { label: "Terms of Service", id: "terms" },
  { label: "Send Feedback", id: "feedback" },
];

const Dashboard = () => {
  const [infoPopup, setInfoPopup] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");

  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const [pairingCode, setPairingCode] = useState("");
  const [pairingMessage, setPairingMessage] = useState("");
  const [pairingLoading, setPairingLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [typed, setTyped] = useState("");

  const navigate = useNavigate();

  // Scroll reveal: sections fade up the first time they enter the viewport
  useEffect(() => {
    const items = document.querySelectorAll(".dashboard-main .reveal");

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Typing placeholder for the search bar
  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || searchQuery) return undefined;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const word = SEARCH_WORDS[wordIndex];

      if (!deleting) {
        charIndex += 1;
        setTyped(word.slice(0, charIndex));

        if (charIndex === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1400);
          return;
        }

        timer = setTimeout(tick, 85);
      } else {
        charIndex -= 1;
        setTyped(word.slice(0, charIndex));

        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % SEARCH_WORDS.length;
          timer = setTimeout(tick, 300);
          return;
        }

        timer = setTimeout(tick, 45);
      }
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch browser search history
  useEffect(() => {
    const fetchBrowserSearches = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setHistoryError("Please log in to view search history.");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/search/history",
          {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load search history");
        }

        setBrowserSearches(result.data || []);
      } catch (error) {
        setHistoryError(error.message);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchBrowserSearches();
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view notifications.");
      }

      const response = await fetch("http://localhost:5000/api/notifications", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load notifications");
      }

      setNotifications(result.data || []);
    } catch (error) {
      setNotificationError(error.message);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark one notification as read
  const handleMarkNotificationRead = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to mark notification as read",
        );
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item,
        ),
      );
    } catch (error) {
      setNotificationError(error.message);
    }
  };

  // Mark all notifications as read
  const handleMarkAllNotificationsRead = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/notifications/read-all",
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to mark all as read");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );
    } catch (error) {
      setNotificationError(error.message);
    }
  };

  const unreadNotificationCount = notifications.filter(
    (item) => !item.isRead,
  ).length;

  const categories = [
    {
      name: "Movies",
      description: "Discover movies you'll love.",
      icon: Clapperboard,
      color: "movies",
      path: "/movies",
      label: "Entertainment",
    },
    {
      name: "Jobs",
      description: "Find your next career opportunity.",
      icon: BriefcaseBusiness,
      color: "jobs",
      path: "/jobs",
      label: "Career",
    },
    {
      name: "Courses",
      description: "Learn new skills and grow.",
      icon: GraduationCap,
      color: "courses",
      path: "/courses",
      label: "Education",
    },
    {
      name: "Products",
      description: "Discover products you'll love.",
      icon: ShoppingBag,
      color: "products",
      path: "/products",
      label: "Shopping",
    },
    {
      name: "Books",
      description: "Find your next great read.",
      icon: BookOpen,
      color: "books",
      path: "/books",
      label: "Reading",
    },
    {
      name: "Recipes",
      description: "Find something delicious to cook.",
      icon: UtensilsCrossed,
      color: "recipes",
      path: "/recipes",
      label: "Food",
    },
    {
      name: "Music",
      description: "Find songs and artists you'll love.",
      icon: Music,
      color: "music",
      path: "/music",
      label: "Audio",
    },
  ];

  const recommendations = [
    {
      title: "Explore something new",
      description: "Discover recommendations based on your interests.",
      icon: Compass,
      tag: "Discover",
    },
    {
      title: "Trending discoveries",
      description: "Explore popular choices across different categories.",
      icon: TrendingUp,
      tag: "Trending",
    },
    {
      title: "Made for you",
      description: "Your personalized recommendations will appear here.",
      icon: Sparkles,
      tag: "Personalized",
    },
  ];

  // Dashboard search
  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setSearchMessage("Please enter something to search.");
      return;
    }

    setSearchMessage(
      `Search integration will be connected later. Your query: "${searchQuery.trim()}"`,
    );
  };

  // Generate extension pairing code
  const handleGeneratePairingCode = async () => {
    setPairingLoading(true);
    setPairingCode("");
    setPairingMessage("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setPairingMessage("Please log in again to connect your extension.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/extension/pairing-code",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not generate pairing code.");
      }

      setPairingCode(result.code);
      setPairingMessage(
        "Your pairing code is ready. Enter it in the extension.",
      );
    } catch (error) {
      setPairingMessage(error.message || "Something went wrong.");
    } finally {
      setPairingLoading(false);
    }
  };

  // Copy pairing code
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pairingCode);
      setPairingMessage("Pairing code copied successfully.");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setPairingMessage("Unable to copy the code. Please copy it manually.");
    }
  };

  // Soft glass light that follows the cursor over the welcome banner
  const handleWelcomeMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    e.currentTarget.style.setProperty(
      "--mouse-x",
      `${e.clientX - rect.left}px`,
    );

    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <ExtensionGate>
      <div className="dashboard-layout">
        {/* Shared sidebar (same on every page) */}
        <AppSidebar />

        {/* Main Dashboard */}
        <main className="dashboard-main">
          {/* Topbar */}
          <header className="dashboard-topbar">
            <div className="topbar-left">
              <div>
                <h3>Dashboard</h3>
                <p className="topbar-subtitle">Your discovery space</p>
              </div>
            </div>

            <div className="topbar-actions">
              {/* Notification Dropdown */}
              <div className="topbar-dropdown-wrapper">
                <button
                  className="topbar-icon-button"
                  onClick={() => {
                    const willOpen = !notificationsOpen;

                    setNotificationsOpen(willOpen);

                    if (willOpen) fetchNotifications();
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={20} />

                  {unreadNotificationCount > 0 && (
                    <span className="notification-count">
                      {unreadNotificationCount > 99
                        ? "99+"
                        : unreadNotificationCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="topbar-dropdown notification-dropdown">
                    <div className="notification-dropdown-header">
                      <div>
                        <h4>Notifications</h4>
                        <span>
                          {unreadNotificationCount} unread notifications
                        </span>
                      </div>

                      <button
                        onClick={handleMarkAllNotificationsRead}
                        disabled={unreadNotificationCount === 0}
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="notification-dropdown-list">
                      {notificationLoading ? (
                        [0, 1, 2].map((n) => (
                          <div className="skeleton-row" key={n}>
                            <div className="skeleton-lines">
                              <div className="skeleton skeleton-line" />
                              <div className="skeleton skeleton-line short" />
                            </div>
                          </div>
                        ))
                      ) : notificationError ? (
                        <p className="notification-dropdown-error">
                          {notificationError}
                        </p>
                      ) : notifications.length === 0 ? (
                        <p className="notification-dropdown-empty">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((item) => (
                          <div
                            className={`notification-dropdown-item ${
                              item.isRead ? "read" : "unread"
                            }`}
                            key={item._id}
                          >
                            <div className="notification-dropdown-content">
                              <h5>{item.title}</h5>
                              <p>{item.message}</p>
                              <span>
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleString()
                                  : ""}
                              </span>
                            </div>

                            {!item.isRead && (
                              <button
                                className="notification-mark-read"
                                onClick={() =>
                                  handleMarkNotificationRead(item._id)
                                }
                                title="Mark as read"
                                aria-label="Mark notification as read"
                              >
                                <CheckCheck size={16} />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <Link
                      to="/notifications"
                      className="notification-view-all"
                      onClick={() => setNotificationsOpen(false)}
                    >
                      View All Notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* Profile Button */}
              <div className="topbar-dropdown-wrapper">
                <button
                  className="profile-button"
                  onClick={() => navigate("/profile")}
                  aria-label="My Account"
                >
                  <div className="dashboard-user">DK</div>
                  <span className="profile-name">My Account</span>
                </button>
              </div>
            </div>
          </header>

          {/* Welcome Section (image comes from the import above) */}
          <section
            className="dashboard-welcome"
            style={{ "--banner-image": `url(${welcomeBanner})` }}
            onMouseMove={handleWelcomeMouseMove}
          >
            <span className="welcome-glow" aria-hidden="true" />

            <div className="welcome-content">
              <span className="welcome-label">
                <Sparkles size={15} />
                YOUR AI DISCOVERY PLATFORM
              </span>

              <h1>
                Welcome to <span>Nexora AI!</span>
              </h1>

              <p>
                Discover something amazing today. Your next favorite movie,
                career opportunity, course, product, book, recipe or song is
                waiting for you.
              </p>
            </div>
          </section>

          {/* Search Section */}
          <section className="dashboard-search-section reveal">
            <div className="section-heading">
              <div>
                <h2>What are you looking for?</h2>
                <p>Search and discover something interesting.</p>
              </div>
            </div>

            <form className="dashboard-search" onSubmit={handleSearch}>
              <Search size={22} />

              <input
                type="text"
                placeholder={
                  typed
                    ? `Search ${typed}`
                    : "Search movies, jobs, courses, products, books..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <button type="submit">Search</button>
            </form>

            {searchMessage && <p className="search-message">{searchMessage}</p>}
          </section>

          {/* Recent searches sliding left to right, with recommendations */}
          <RecentSearchCarousel
            searches={browserSearches}
            loading={historyLoading}
            error={historyError}
          />

          {/* Categories */}
          <section className="category-section reveal">
            <div className="section-heading">
              <div>
                <h2>Explore Categories</h2>
                <p>Choose what you want to discover today.</p>
              </div>
            </div>

            <div className="category-grid">
              {categories.map((category, index) => {
                const Icon = category.icon;

                return (
                  <Link
                    to={category.path}
                    className={`category-card ${category.color}`}
                    style={{ "--i": index }}
                    key={category.name}
                  >
                    <div className="category-card-top">
                      <div className="category-icon">
                        <Icon size={29} />
                      </div>

                      <span className="category-label">{category.label}</span>
                    </div>

                    <h3>{category.name}</h3>
                    <p>{category.description}</p>

                    <ArrowUpRight className="category-arrow" size={22} />
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Chrome Extension Pairing */}
          <section className="extension-pairing-section reveal">
            <div className="extension-pairing-content">
              <div className="extension-pairing-heading">
                <div className="extension-pairing-icon">
                  <Puzzle size={25} />
                </div>

                <div>
                  <h2>Connect Nexora AI Extension</h2>
                  <p>
                    Connect your browser to Nexora AI and discover
                    recommendations from your Google searches.
                  </p>
                </div>
              </div>

              <button
                className="extension-generate-button"
                onClick={handleGeneratePairingCode}
                disabled={pairingLoading}
              >
                {pairingLoading ? (
                  <>
                    <RefreshCw size={17} className="spin-icon" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Puzzle size={17} />
                    Generate Pairing Code
                  </>
                )}
              </button>

              {pairingCode && (
                <div className="extension-code-container">
                  <p>Your temporary pairing code</p>

                  <div className="extension-code-row">
                    <strong aria-label={pairingCode}>
                      {pairingCode.split("").map((char, i) => (
                        <span
                          className="code-char"
                          style={{ "--i": i }}
                          key={`${pairingCode}-${i}`}
                          aria-hidden="true"
                        >
                          {char}
                        </span>
                      ))}
                    </strong>

                    <button
                      type="button"
                      className={copied ? "copied" : ""}
                      onClick={handleCopyCode}
                      title="Copy pairing code"
                    >
                      {copied ? <Check size={17} /> : <Copy size={17} />}
                    </button>
                  </div>

                  <span>
                    This code expires in 5 minutes and can only be used once.
                  </span>
                </div>
              )}

              {pairingMessage && (
                <p className="extension-pairing-message">{pairingMessage}</p>
              )}
            </div>
          </section>

          {/* Personalized Discoveries */}
          <section className="recommendation-section reveal">
            <div className="section-heading recommendation-heading">
              <div>
                <h2>
                  <Sparkles size={22} />
                  Personalized Discoveries
                </h2>

                <p>Suggestions selected for your interests.</p>
              </div>

              <span className="coming-soon-label">AI POWERED</span>
            </div>

            <div className="recommendation-grid">
              {recommendations.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    className="recommendation-card"
                    style={{ "--i": index }}
                    key={item.title}
                  >
                    <div className="recommendation-card-top">
                      <div className="recommendation-icon">
                        <Icon size={25} />
                      </div>

                      <span>{item.tag}</span>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <footer className="dash-footer reveal">
            <div className="dash-footer-main">
              <div className="dash-footer-brand">
                <Link to="/dashboard" className="dash-footer-logo">
                  <img
                    src={logo}
                    alt="Nexora-Ai logo"
                    style={{ height: "50px", width: "50px" }}
                    className="dash-footer-logo-mark"
                  />
                  <span>
                    Nexora <b>AI</b>
                  </span>
                </Link>
                <p className="dash-footer-tagline">
                  Discover more. Explore smarter.
                </p>
              </div>

              <nav className="dash-footer-links" aria-label="Useful links">
                {footerLinks.map((l, index) => (
                  <a
                    key={l.id}
                    href={`#${l.id}`}
                    style={{ "--i": index }}
                    onClick={(e) => {
                      e.preventDefault();
                      setInfoPopup(l.id);
                    }}
                  >
                    {l.label}
                  </a>
                ))}
              </nav>

              <div className="dash-footer-actions">
                <div className="dash-footer-socials">
                  {footerSocials.map(
                    ({ name, href, icon: Icon, external, brand }, index) => (
                      <a
                        key={name}
                        href={href}
                        aria-label={name}
                        title={name}
                        style={{ "--i": index, "--brand": brand }}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        <Icon size={17} />
                      </a>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  className="dash-footer-top"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  aria-label="Back to top"
                  title="Back to top"
                >
                  <ArrowUp size={18} />
                </button>
              </div>
            </div>

            <div className="dash-footer-bottom">
              <span>© 2026 Nexora AI. All rights reserved.</span>
              <span>
                Made with{" "}
                <Heart
                  size={12}
                  className="dash-footer-heart"
                  fill="currentColor"
                />{" "}
                for smarter discovery
              </span>
            </div>
          </footer>

          {infoPopup && (
            <InfoPopup type={infoPopup} onClose={() => setInfoPopup(null)} />
          )}
        </main>
      </div>
    </ExtensionGate>
  );
};

export default Dashboard;