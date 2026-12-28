import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

const API_URL = "http://localhost:5000/api/auth/settings";
const SUCCESS_MESSAGE = "Settings saved successfully!";

const Settings = () => {
  const navigate = useNavigate();

  const [settings, setSettings] = useState({
    notifications: {
      search: true,
      recommendation: true,
      extension: true,
      account: true,
    },
    automaticSearchDetection: true,
    appearance: "dark",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Get saved settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load settings");
        }

        setSettings((previous) => ({
          ...previous,
          ...result.data,
          notifications: {
            ...previous.notifications,
            ...(result.data.notifications || {}),
          },
        }));

        document.documentElement.setAttribute(
          "data-theme",
          result.data.appearance || "dark",
        );
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Save settings to backend
  const saveSettings = async (updatedSettings) => {
    try {
      setSaving(true);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedSettings),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save settings");
      }

      setSettings(result.data);
      setMessage(SUCCESS_MESSAGE);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Toggle notification preferences
  const handleNotificationChange = (key) => {
    const updatedSettings = {
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    };

    saveSettings(updatedSettings);
  };

  // Toggle automatic search detection
  const handleDetectionChange = () => {
    const updatedSettings = {
      ...settings,
      automaticSearchDetection: !settings.automaticSearchDetection,
    };

    saveSettings(updatedSettings);
  };

  // Change appearance
  const handleAppearanceChange = (appearance) => {
    document.documentElement.setAttribute("data-theme", appearance);

    const updatedSettings = {
      ...settings,
      appearance,
    };

    saveSettings(updatedSettings);
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <span className="settings-spinner" aria-hidden="true" />
        <span className="settings-loading-text">Loading your settings...</span>
      </div>
    );
  }

  return (
    <div className="settings-page">
      {/* Animated background orbs */}
      <span className="settings-orb settings-orb-1" aria-hidden="true" />
      <span className="settings-orb settings-orb-2" aria-hidden="true" />

      <div className="settings-container">
        {/* Header */}
        <div className="settings-header">
          <div>
            <p className="settings-subtitle">PERSONALIZE YOUR EXPERIENCE</p>
            <h1>Settings</h1>
            <p>Manage your Nexora AI preferences and account settings.</p>
          </div>

          <button
            className="settings-back-button"
            onClick={() => navigate("/dashboard")}
          >
            <span className="back-arrow">←</span> Dashboard
          </button>
        </div>

        {/* key replays the pop / shake animation for every new message */}
        {message && (
          <div
            key={message}
            role="status"
            className={`settings-message ${
              message === SUCCESS_MESSAGE ? "" : "error"
            }`}
          >
            {message}
          </div>
        )}

        {saving && (
          <p className="settings-saving">
            <span className="settings-btn-spinner" aria-hidden="true" />
            Saving changes...
          </p>
        )}

        {/* Chrome Extension */}
        <section className="settings-section">
          <div className="settings-section-heading">
            <h2>Chrome Extension</h2>
            <p>Manage your browser integration preferences.</p>
          </div>

          <div className="settings-option">
            <div>
              <h3>Automatic Search Detection</h3>
              <p>
                Allow Nexora AI to use your automatic search detection
                preference.
              </p>
            </div>

            <button
              className={`settings-toggle ${
                settings.automaticSearchDetection ? "active" : ""
              }`}
              onClick={handleDetectionChange}
              aria-label="Toggle automatic search detection"
              aria-pressed={settings.automaticSearchDetection}
            >
              <span />
            </button>
          </div>

          <div className="settings-option">
            <div>
              <h3>Extension Management</h3>
              <p>Manage your connected Chrome extension.</p>
            </div>

            <button
              className="settings-action-button"
              onClick={() => navigate("/dashboard")}
            >
              View Dashboard
            </button>
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="settings-section">
          <div className="settings-section-heading">
            <h2>Notification Preferences</h2>
            <p>Choose which notifications you want to receive.</p>
          </div>

          {[
            {
              key: "search",
              title: "Search Notifications",
              description: "Receive updates when your searches are captured.",
            },
            {
              key: "recommendation",
              title: "Recommendation Notifications",
              description:
                "Get notified when new recommendations are available.",
            },
            {
              key: "extension",
              title: "Extension Notifications",
              description: "Receive Chrome extension connection updates.",
            },
            {
              key: "account",
              title: "Account Notifications",
              description: "Get important account and profile updates.",
            },
          ].map((item) => (
            <div className="settings-option" key={item.key}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <button
                className={`settings-toggle ${
                  settings.notifications[item.key] ? "active" : ""
                }`}
                onClick={() => handleNotificationChange(item.key)}
                aria-label={`Toggle ${item.title}`}
                aria-pressed={settings.notifications[item.key]}
              >
                <span />
              </button>
            </div>
          ))}
        </section>

        {/* Privacy and Data */}
        <section className="settings-section">
          <div className="settings-section-heading">
            <h2>Privacy & Data</h2>
            <p>Manage your search history and personal data.</p>
          </div>

          <div className="settings-option">
            <div>
              <h3>Search History</h3>
              <p>View and manage your previously captured searches.</p>
            </div>

            <button
              className="settings-action-button"
              onClick={() => navigate("/history")}
            >
              Manage History
            </button>
          </div>

          <div className="settings-option">
            <div>
              <h3>Clear Search History</h3>
              <p>
                Open your search history to manage or delete saved searches.
              </p>
            </div>

            <button
              className="settings-action-button"
              onClick={() => navigate("/history")}
            >
              View History
            </button>
          </div>
        </section>

        {/* Account and Security */}
        <section className="settings-section">
          <div className="settings-section-heading">
            <h2>Account & Security</h2>
            <p>Manage your Nexora AI account.</p>
          </div>

          <div className="settings-option">
            <div>
              <h3>Profile Information</h3>
              <p>Update your username and email address.</p>
            </div>

            <button
              className="settings-action-button"
              onClick={() => navigate("/profile")}
            >
              Manage Profile
            </button>
          </div>

          <div className="settings-option">
            <div>
              <h3>Notifications</h3>
              <p>Manage your account notifications.</p>
            </div>

            <button
              className="settings-action-button"
              onClick={() => navigate("/notifications")}
            >
              View Notifications
            </button>
          </div>
        </section>

        {/* Appearance */}
        <section className="settings-section">
          <div className="settings-section-heading">
            <h2>Appearance</h2>
            <p>Choose how Nexora AI looks on your device.</p>
          </div>

          <div className="settings-appearance-options">
            <button
              className={`settings-theme-card ${
                settings.appearance === "dark" ? "selected" : ""
              }`}
              onClick={() => handleAppearanceChange("dark")}
              aria-pressed={settings.appearance === "dark"}
            >
              <span className="theme-preview dark-preview" />
              <strong>Dark Mode</strong>
              <small>Dark background</small>
            </button>

            <button
              className={`settings-theme-card ${
                settings.appearance === "light" ? "selected" : ""
              }`}
              onClick={() => handleAppearanceChange("light")}
              aria-pressed={settings.appearance === "light"}
            >
              <span className="theme-preview light-preview" />
              <strong>Light Mode</strong>
              <small>Light background</small>
            </button>
          </div>
        </section>

        <div className="settings-footer">Nexora AI · Settings</div>
      </div>
    </div>
  );
};

export default Settings;