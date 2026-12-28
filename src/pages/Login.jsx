import React, { useState } from "react";
import "./Login.css";

import {
  Sparkles,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Globe,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Login failed");
        return;
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.data));

      setMessage("Login successful!");

      const userRole = result.data?.role;

      if (userRole === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
      
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Animated background orbs */}
        <span className="login-orb login-orb-1" aria-hidden="true" />
        <span className="login-orb login-orb-2" aria-hidden="true" />

        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">
            <Sparkles size={27} />
          </div>

          <h1>
            Nexora <span>AI</span>
          </h1>
        </div>

        {/* Login Content */}
        <div className="login-content">
          <div className="login-card">
            {/* Heading */}
            <div className="login-heading">
              <h2>
                Welcome <span>Back</span>
              </h2>

              <p className="login-description">
                Sign in to discover what matters to you.
              </p>
            </div>

            <form className="login-form" onSubmit={handleLogin}>
              {/* Email */}
              <div className="login-field">
                <label htmlFor="login-email">Email Address</label>

                <div className="login-input-wrapper">
                  <Mail className="login-input-icon" size={19} />

                  <input
                    id="login-email"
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
              <div className="login-field">
                <label htmlFor="login-password">Password</label>

                <div className="login-input-wrapper">
                  <LockKeyhole className="login-input-icon" size={19} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="login-forgot">
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              {/* Login Button */}
              <button type="submit" className="login-button" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

              {/* Message (key re-triggers the pop / shake each time) */}
              {message && (
                <p
                  key={message}
                  className={`login-message ${
                    message === "Login successful!" ? "success" : "error"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}

              {/* Divider */}
              <div className="login-divider">
                <span>OR</span>
              </div>

              {/* Social Login */}
              <div className="login-social">
                <button type="button">
                  <Globe size={19} />
                  Continue with Google
                </button>
              </div>

              {/* Signup Link */}
              <p className="login-signup-link">
                Don't have an account?
                <Link to="/signup">Sign up</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
