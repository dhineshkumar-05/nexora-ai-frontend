import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BellRing,
  CalendarDays,
  Sparkles,
  Film,
  Briefcase,
  GraduationCap,
  ShoppingBag,
  Check,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";
import "./Profile.css";

const API_URL = "http://localhost:5000/api/auth/profile";
const INTERESTS_URL = "http://localhost:5000/api/auth/profile/interests";
const PASSWORD_URL = "http://localhost:5000/api/auth/change-password";
const NOTIFICATIONS_URL = "http://localhost:5000/api/notifications";

// Interest options shown on the profile (used to improve recommendations)
const INTEREST_GROUPS = [
  {
    key: "movies",
    title: "Movies",
    icon: Film,
    items: ["Action", "Comedy", "Drama", "Sci-Fi", "Thriller", "Romance", "Animation", "Horror"],
  },
  {
    key: "jobs",
    title: "Jobs",
    icon: Briefcase,
    items: ["Software", "Data & AI", "Design", "Marketing", "Finance", "Healthcare"],
  },
  {
    key: "courses",
    title: "Courses",
    icon: GraduationCap,
    items: ["Programming", "AI & ML", "Business", "Design", "Languages", "Personal Growth"],
  },
  {
    key: "products",
    title: "Products",
    icon: ShoppingBag,
    items: ["Electronics", "Fashion", "Home", "Books", "Fitness", "Beauty"],
  },
];

const readLocalInterests = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("interests") || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

// Password strength: 0 (empty) to 4 (strong)
const getPasswordStrength = (value) => {
  if (!value) return { score: 0, label: "" };

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  const labels = ["Weak", "Weak", "Fair", "Good", "Strong"];
  return { score: Math.max(score, 1), label: labels[score] };
};

// Number that counts up when it appears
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
    const duration = 900;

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

const Profile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Activity stats
  const [stats, setStats] = useState(null);

  // Interests
  const [interests, setInterests] = useState([]);
  const [savedInterests, setSavedInterests] = useState([]);
  const [savingInterests, setSavingInterests] = useState(false);
  const [interestMessage, setInterestMessage] = useState(null);

  // Change password
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  // Get profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load profile");
        }

        setProfile(result.data);
        setFormData({
          username: result.data.username || "",
          email: result.data.email || "",
        });

        // Use interests from the server if available, otherwise this device's copy
        const startingInterests = Array.isArray(result.data.interests)
          ? result.data.interests
          : readLocalInterests();

        setInterests(startingInterests);
        setSavedInterests(startingInterests);
      } catch (error) {
        setMessage(error.message);
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Get activity stats (uses your existing notifications API)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch(NOTIFICATIONS_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const result = await response.json();
        if (!response.ok) throw new Error();

        const list = result.data || [];

        setStats({
          total: list.length,
          unread: list.filter((item) => !item.isRead).length,
        });
      } catch {
        setStats({ total: 0, unread: 0 });
      }
    };

    fetchStats();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Save updated profile
  const handleSave = async (e) => {
    e.preventDefault();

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
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Profile update failed");
      }

      setProfile(result.data);
      setFormData({
        username: result.data.username,
        email: result.data.email,
      });

      // Update saved user information
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...result.data,
        })
      );

      setIsEditing(false);
      setMessage("Profile updated successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      username: profile.username,
      email: profile.email,
    });

    setIsEditing(false);
    setMessage("");
  };

  // Select / unselect an interest
  const toggleInterest = (item) => {
    setInterestMessage(null);
    setInterests((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  };

  // Save interests
  const handleSaveInterests = async () => {
    try {
      setSavingInterests(true);
      setInterestMessage(null);

      const token = localStorage.getItem("token");

      const response = await fetch(INTERESTS_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ interests }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not save interests");
      }

      localStorage.setItem("interests", JSON.stringify(interests));
      setSavedInterests(interests);
      setInterestMessage({
        type: "success",
        text: "Your interests were saved!",
      });
    } catch (error) {
      // Keep a copy on this device so the choices are not lost
      localStorage.setItem("interests", JSON.stringify(interests));
      setSavedInterests(interests);
      setInterestMessage({
        type: "error",
        text: `${error.message}. Your choices are saved on this device only.`,
      });
    } finally {
      setSavingInterests(false);
    }
  };

  // Password form
  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
  };

  const toggleShowPassword = (field) => {
    setShowPassword((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "Passwords do not match" });
      return;
    }

    try {
      setPasswordSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch(PASSWORD_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not change password");
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordMessage({
        type: "success",
        text: "Password changed successfully!",
      });
    } catch (error) {
      setPasswordMessage({ type: "error", text: error.message });
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <span className="profile-spinner" aria-hidden="true" />
        <span className="profile-loading-text">Loading your profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-loading">
        {message || "Unable to load your profile."}
      </div>
    );
  }

  const initials = profile.username
    ? profile.username
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "—";

  const interestsChanged =
    [...interests].sort().join("|") !== [...savedInterests].sort().join("|");

  const strength = getPasswordStrength(passwordForm.newPassword);
  const passwordsMatch =
    passwordForm.confirmPassword &&
    passwordForm.newPassword === passwordForm.confirmPassword;

  const passwordFields = [
    { key: "current", name: "currentPassword", label: "Current Password", auto: "current-password" },
    { key: "new", name: "newPassword", label: "New Password", auto: "new-password" },
    { key: "confirm", name: "confirmPassword", label: "Confirm New Password", auto: "new-password" },
  ];

  const statCards = [
    { label: "Member since", icon: CalendarDays, text: memberSince },
    { label: "Notifications", icon: Bell, value: stats ? stats.total : null },
    { label: "Unread", icon: BellRing, value: stats ? stats.unread : null },
    { label: "Interests", icon: Sparkles, value: savedInterests.length },
  ];

  return (
    <div className="profile-page">
      {/* Animated background orbs */}
      <span className="profile-orb profile-orb-1" aria-hidden="true" />
      <span className="profile-orb profile-orb-2" aria-hidden="true" />

      <div className="profile-page-container">
        <div className="profile-page-header">
          <h1>My Profile</h1>
          <p>Manage your personal account information.</p>
        </div>

        <div className="profile-main-card">
          <div className="profile-main-heading">
            <div className="profile-avatar">{initials}</div>

            <div>
              <h2>{profile.username}</h2>
              <p>{profile.email}</p>
            </div>
          </div>

          <div className="profile-information">
            <h3>Personal Information</h3>

            {message && (
              <div
                key={message}
                role="status"
                className={`profile-message ${
                  messageType === "success"
                    ? "profile-success"
                    : "profile-error"
                }`}
              >
                {message}
              </div>
            )}

            <form
              className={`profile-form ${isEditing ? "is-editing" : ""}`}
              onSubmit={handleSave}
            >
              <div className="profile-form-group">
                <label htmlFor="profile-username">Username</label>
                <input
                  id="profile-username"
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              {isEditing ? (
                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="profile-btn-spinner" aria-hidden="true" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => {
                    setIsEditing(true);
                    setMessage("");
                  }}
                >
                  Edit Profile
                </button>
              )}
            </form>
          </div>

          <div className="profile-account-details">
            <div className="profile-account-item">
              <span>Account ID</span>
              <strong>{profile.id}</strong>
            </div>
          </div>
        </div>

        {/* Activity stats */}
        <div className="profile-stats-grid">
          {statCards.map(({ label, icon: Icon, value, text }, index) => (
            <div
              className="profile-stat-card"
              key={label}
              style={{ "--i": index }}
            >
              <span className="profile-stat-icon">
                <Icon size={20} />
              </span>

              <div>
                <strong>
                  {text !== undefined ? (
                    text
                  ) : value === null ? (
                    "—"
                  ) : (
                    <CountUp value={value} />
                  )}
                </strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Interests */}
        <section className="profile-section-card profile-interests-card">
          <div className="profile-section-heading">
            <div>
              <h3>Your Interests</h3>
              <p>
                Pick what you like. Nexora AI uses this to personalize your
                recommendations.
              </p>
            </div>

            <span className="profile-count-pill">
              {interests.length} selected
            </span>
          </div>

          {interestMessage && (
            <div
              key={interestMessage.text}
              role="status"
              className={`profile-message ${
                interestMessage.type === "success"
                  ? "profile-success"
                  : "profile-error"
              }`}
            >
              {interestMessage.text}
            </div>
          )}

          <div className="interest-groups">
            {INTEREST_GROUPS.map(({ key, title, icon: Icon, items }) => {
              const selectedCount = items.filter((item) =>
                interests.includes(`${title}: ${item}`)
              ).length;

              return (
                <div className="interest-group" key={key}>
                  <div className="interest-group-title">
                    <span className={`interest-group-icon ${key}`}>
                      <Icon size={17} />
                    </span>
                    <h4>{title}</h4>
                    {selectedCount > 0 && <small>{selectedCount}</small>}
                  </div>

                  <div className="interest-chips">
                    {items.map((item) => {
                      const value = `${title}: ${item}`;
                      const selected = interests.includes(value);

                      return (
                        <button
                          type="button"
                          key={value}
                          className={`interest-chip ${selected ? "selected" : ""}`}
                          onClick={() => toggleInterest(value)}
                          aria-pressed={selected}
                        >
                          <Check size={14} />
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="profile-section-footer">
            {interestsChanged && (
              <span className="profile-unsaved">Unsaved changes</span>
            )}

            <button
              type="button"
              className="profile-save-button"
              onClick={handleSaveInterests}
              disabled={!interestsChanged || savingInterests}
            >
              {savingInterests ? (
                <>
                  <span className="profile-btn-spinner" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                "Save Interests"
              )}
            </button>
          </div>
        </section>

        {/* Change password */}
        <section className="profile-section-card profile-security-card">
          <div className="profile-section-heading">
            <div>
              <h3>Security</h3>
              <p>Change your password to keep your account safe.</p>
            </div>

            <span className="profile-security-icon">
              <KeyRound size={20} />
            </span>
          </div>

          {passwordMessage && (
            <div
              key={passwordMessage.text}
              role="status"
              className={`profile-message ${
                passwordMessage.type === "success"
                  ? "profile-success"
                  : "profile-error"
              }`}
            >
              {passwordMessage.text}
            </div>
          )}

          <form className="profile-form" onSubmit={handleChangePassword}>
            {passwordFields.map(({ key, name, label, auto }) => (
              <div className="profile-form-group" key={key}>
                <label htmlFor={`profile-${name}`}>{label}</label>

                <div className="profile-password-wrapper">
                  <input
                    id={`profile-${name}`}
                    type={showPassword[key] ? "text" : "password"}
                    name={name}
                    value={passwordForm[name]}
                    onChange={handlePasswordChange}
                    autoComplete={auto}
                    required
                  />

                  <button
                    type="button"
                    className="profile-password-toggle"
                    onClick={() => toggleShowPassword(key)}
                    aria-label={
                      showPassword[key] ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword[key] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Strength meter under the new password field */}
                {key === "new" && passwordForm.newPassword && (
                  <div className="password-strength">
                    <div className="password-strength-track">
                      <span
                        className={`password-strength-fill level-${strength.score}`}
                        style={{ width: `${(strength.score / 4) * 100}%` }}
                      />
                    </div>
                    <small className={`level-${strength.score}`}>
                      {strength.label}
                    </small>
                  </div>
                )}

                {/* Match indicator under the confirm field */}
                {key === "confirm" && passwordsMatch && (
                  <small className="password-match">
                    <Check size={14} /> Passwords match
                  </small>
                )}
              </div>
            ))}

            <button
              type="submit"
              className="profile-save-button"
              disabled={passwordSaving}
            >
              {passwordSaving ? (
                <>
                  <span className="profile-btn-spinner" aria-hidden="true" />
                  Updating...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        </section>

        <button
          className="profile-cancel-button profile-back-button"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default Profile;