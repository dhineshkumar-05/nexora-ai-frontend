import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { isLoggedIn, verifyAuth, getHomePath } from "../utils/authUtils";

const PublicRoute = ({ children }) => {
  const [status, setStatus] = useState(() =>
    isLoggedIn() ? "checking" : "loggedOut"
  );

  useEffect(() => {
    if (status !== "checking") return;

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
  }, [status]);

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

  if (status === "authenticated") {
    return <Navigate to={getHomePath()} replace />;
  }

  // Show public pages even if the backend is temporarily unavailable.
  return children;
};

export default PublicRoute;