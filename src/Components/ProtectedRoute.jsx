import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { verifyAuth } from "../utils/authUtils";

const ProtectedRoute = ({ children }) => {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    const checkAuthentication = async () => {
      const result = await verifyAuth();

      if (!cancelled) {
        setStatus(result.status);
      }
    };

    checkAuthentication();

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "checking") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#050816",
          color: "#94a3b8",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        Checking authentication...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "unavailable") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#050816",
          color: "#94a3b8",
          fontFamily: "Inter, system-ui, sans-serif",
          textAlign: "center",
          padding: "20px",
        }}
      >
        <div>
          <h2 style={{ color: "#ffffff" }}>
            Unable to verify your session
          </h2>

          <p>
            The server may be temporarily unavailable. Please try again.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: "15px",
              padding: "11px 22px",
              border: "none",
              borderRadius: "8px",
              background: "linear-gradient(90deg, #397cff, #a66bff)",
              color: "#ffffff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;