
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { verifyAdmin } from "../utils/authutils";

const AdminRoute = ({ children }) => {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    const checkAdminAccess = async () => {
      const result = await verifyAdmin();

      if (!cancelled) {
        setStatus(result.status);
      }
    };

    checkAdminAccess();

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
        Verifying admin access...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "forbidden") {
    return <Navigate to="/dashboard" replace />;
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
          textAlign: "center",
          padding: "20px",
        }}
      >
        <div>
          <h2 style={{ color: "#ffffff" }}>
            Unable to verify admin access
          </h2>

          <p>Please check your backend connection and try again.</p>

          <button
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

export default AdminRoute;
