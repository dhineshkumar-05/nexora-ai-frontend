import React, { useState } from "react";
import "./Signup.css";

import {
  Sparkles,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Signup failed");
        return;
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.data));

      setMessage("Account created successfully!");

      navigate("/dashboard");
    } catch (error) {
      console.error("Signup error:", error);
      setMessage("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        {/* Animated background orbs */}
        <span className="signup-orb signup-orb-1" aria-hidden="true" />
        <span className="signup-orb signup-orb-2" aria-hidden="true" />

        {/* Logo */}
        <div className="signup-logo">
          <div className="signup-logo-icon">
            <Sparkles size={27} />
          </div>

          <h1>
            Nexora <span>AI</span>
          </h1>
        </div>

        {/* Signup Card */}
        <div className="signup-content">
          <div className="signup-card">
            {/* Heading */}
            <div className="signup-heading">
              <h2>
                Create Your <span>Account</span>
              </h2>

              <p className="signup-description">
                Join Nexora AI and get personalized recommendations, just for you.
              </p>
            </div>

            <form className="signup-form" onSubmit={handleSignup}>
              {/* Full Name */}
              <div className="signup-field">
                <label htmlFor="signup-username">Full Name</label>

                <div className="signup-input-wrapper">
                  <UserRound className="signup-input-icon" size={19} />

                  <input
                    id="signup-username"
                    type="text"
                    placeholder="Enter your name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="signup-field">
                <label htmlFor="signup-email">Email Address</label>

                <div className="signup-input-wrapper">
                  <Mail className="signup-input-icon" size={19} />

                  <input
                    id="signup-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="signup-field">
                <label htmlFor="signup-password">Password</label>

                <div className="signup-input-wrapper">
                  <LockKeyhole className="signup-input-icon" size={19} />

                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="signup-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="signup-field">
                <label htmlFor="signup-confirm-password">Confirm Password</label>

                <div className="signup-input-wrapper">
                  <LockKeyhole className="signup-input-icon" size={19} />

                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="signup-password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Message (key re-triggers the pop / shake each time) */}
              {message && (
                <p
                  key={message}
                  className={`signup-message ${
                    message === "Account created successfully!"
                      ? "success"
                      : "error"
                  }`}
                  role="alert"
                >
                  {message}
                </p>
              )}

              {/* Signup Button */}
              <button type="submit" className="signup-button" disabled={loading}>
                {loading ? (
                  <>
                    <span className="signup-spinner" aria-hidden="true" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

              {/* Login Link */}
              <p className="signup-login-link">
                Already have an account?
                <Link to="/login">Login</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;