const API_URL = "http://localhost:5000/api/auth/profile";

export const getToken = () => {
  return localStorage.getItem("token");
};

export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// "/admin" for admins, "/dashboard" for everyone else
export const getHomePath = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.role === "admin" ? "/admin" : "/dashboard";
  } catch {
    return "/dashboard";
  }
};

const isTokenExpired = (token) => {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) return true;

    const base64 = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const payload = JSON.parse(atob(base64));

    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
};

// Quick local check. The backend still verifies the token.
export const isLoggedIn = () => {
  const token = getToken();

  if (!token) return false;

  if (isTokenExpired(token)) {
    clearAuth();
    return false;
  }

  return true;
};

// Verify the token with the backend.
export const verifyAuth = async () => {
  const token = getToken();

  if (!token) {
    return { status: "unauthenticated" };
  }

  if (isTokenExpired(token)) {
    clearAuth();
    return { status: "unauthenticated" };
  }

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result = await response.json().catch(() => null);

    if (response.status === 401 || response.status === 403) {
      clearAuth();
      return { status: "unauthenticated" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    if (result?.success) {
      return { status: "authenticated" };
    }

    clearAuth();
    return { status: "unauthenticated" };
  } catch (error) {
    console.error("Authentication verification failed:", error);

    // Keep the token if the server is temporarily unreachable.
    return { status: "unavailable" };
  }
};

export const verifyAdmin = async () => {
  const token = getToken();

  if (!token || isTokenExpired(token)) {
    clearAuth();
    return { status: "unauthenticated" };
  }

  try {
    const response = await fetch("http://localhost:5000/api/admin/verify", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result = await response.json().catch(() => null);

    if (response.status === 401) {
      clearAuth();
      return { status: "unauthenticated" };
    }

    if (response.status === 403) {
      return { status: "forbidden" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    if (result?.success && result?.admin?.role === "admin") {
      return {
        status: "authorized",
        admin: result.admin,
      };
    }

    return { status: "forbidden" };
  } catch (error) {
    console.error("Admin verification failed:", error);
    return { status: "unavailable" };
  }
};