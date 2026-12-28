import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  Clock,
  Sparkles,
  Puzzle,
  User,
  Search,
  Settings,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Notifications.css";

const API_URL = "http://localhost:5000/api/notifications";

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Animation state: ids that are playing their "slide out" animation
  const [removingIds, setRemovingIds] = useState([]);
  const [clearing, setClearing] = useState(false);

  const token = localStorage.getItem("token");

  // Get notifications from backend
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch notifications");
      }

      setNotifications(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Calculate unread count
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Filter notifications
  const filteredNotifications = notifications.filter((notification) => {
    if (activeFilter === "unread") {
      return !notification.isRead;
    }

    if (activeFilter === "read") {
      return notification.isRead;
    }

    return true;
  });

  // Mark one notification as read
  const handleMarkAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to mark as read");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true);

      const response = await fetch(`${API_URL}/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to mark all as read");
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Delete one notification (slides out, then is removed)
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete notification");
      }

      setRemovingIds((previous) => [...previous, id]);

      setTimeout(() => {
        setNotifications((previous) =>
          previous.filter((notification) => notification._id !== id)
        );
        setRemovingIds((previous) => previous.filter((item) => item !== id));
      }, 350);
    } catch (err) {
      alert(err.message);
    }
  };

  // Clear all notifications (all slide out together)
  const handleClearAll = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete all notifications? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to clear notifications");
      }

      setClearing(true);

      setTimeout(() => {
        setNotifications([]);
        setClearing(false);
      }, 400);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case "recommendation":
        return <Sparkles />;

      case "extension":
        return <Puzzle />;

      case "account":
        return <User />;

      case "search":
        return <Search />;

      case "system":
        return <Settings />;

      default:
        return <Bell />;
    }
  };

  // Format notification date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="notifications-page">
      <div className="notifications-container">
        {/* Header */}
        <div className="notifications-header">
          <div>
            <button
              className="notifications-back-btn"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1>
              <Bell size={28} className="header-bell" />
              Notifications
            </h1>

            <p>Stay updated with everything happening in Nexora AI.</p>
          </div>

          <div className="notification-header-actions">
            <button
              className="notification-refresh-btn"
              onClick={fetchNotifications}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "refresh-spinning" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Notification Controls */}
        <div className="notifications-toolbar">
          {/* Filter Buttons */}
          <div className="notification-filters">
            <button
              className={activeFilter === "all" ? "active" : ""}
              onClick={() => setActiveFilter("all")}
            >
              All
              <Bell size={16} />
            </button>

            <button
              className={activeFilter === "unread" ? "active" : ""}
              onClick={() => setActiveFilter("unread")}
            >
              Unread
              <Bell size={16} />
            </button>

            <button
              className={activeFilter === "read" ? "active" : ""}
              onClick={() => setActiveFilter("read")}
            >
              Read
              <CheckCheck size={16} />
            </button>
          </div>

          {/* Toolbar Actions */}
          <div className="notification-toolbar-actions">
            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || actionLoading}
            >
              <CheckCheck size={16} />
              Mark All as Read
            </button>

            <button
              className="clear-notifications-btn"
              onClick={handleClearAll}
              disabled={notifications.length === 0 || actionLoading}
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>
        </div>

        {/* Notification List (key restarts the entrance when the filter changes) */}
        <div className="notifications-list" key={activeFilter}>
          {loading ? (
            <div className="notifications-message">
              <RefreshCw className="loading-icon" size={25} />
              <p>Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="notifications-message error-message">
              <p>{error}</p>
              <button onClick={fetchNotifications}>Try Again</button>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notifications-message empty-state">
              <Bell size={42} />
              <h3>No Notifications Found</h3>

              <p>
                {activeFilter === "unread"
                  ? "You're all caught up! No unread notifications."
                  : activeFilter === "read"
                  ? "You don't have any read notifications."
                  : "You don't have any notifications yet."}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification, index) => (
              <div
                className={`notification-item ${
                  notification.isRead ? "read" : "unread"
                } ${
                  clearing || removingIds.includes(notification._id)
                    ? "removing"
                    : ""
                }`}
                style={{ "--i": Math.min(index, 10) }}
                key={notification._id}
              >
                <div className={`notification-icon ${notification.type}`}>
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3>{notification.title}</h3>

                    {!notification.isRead && (
                      <span className="unread-indicator">New</span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span className="notification-category">
                      {notification.type}
                    </span>

                    <span>
                      <Clock size={13} />
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="notification-item-actions">
                  {!notification.isRead && (
                    <button
                      title="Mark as read"
                      onClick={() => handleMarkAsRead(notification._id)}
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    className="notification-delete-btn"
                    title="Delete notification"
                    onClick={() => handleDelete(notification._id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;