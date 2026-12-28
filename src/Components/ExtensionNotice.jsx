import React, { useEffect, useState } from "react";

// Change this to your Chrome Web Store link when the extension is published
const INSTALL_URL = "https://chromewebstore.google.com/";
const STORAGE_KEY = "nexora-extension-notice-closed";

const isInstalled = () =>
  document.documentElement.getAttribute("data-nexora-extension") === "installed";

const wasClosed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "yes";
  } catch {
    return false;
  }
};

const ExtensionNotice = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (wasClosed()) return undefined;

    // Wait 2 seconds so the extension has time to be detected
    const timer = setTimeout(() => {
      if (!isInstalled()) setShow(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setShow(false);

    try {
      localStorage.setItem(STORAGE_KEY, "yes");
    } catch {
      // ignore
    }
  };

  if (!show) return null;

  return (
    <div style={styles.card} role="dialog" aria-label="Install extension">
      <button
        type="button"
        style={styles.close}
        onClick={handleClose}
        aria-label="Close"
      >
        ✕
      </button>

      <div style={styles.logo}>N</div>

      <div style={styles.body}>
        <h4 style={styles.title}>Get the Nexora AI extension</h4>

        <p style={styles.text}>
          Install and enable it to get recommendations from your Google
          searches.
        </p>

        <a
          href={INSTALL_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={styles.button}
        >
          Install extension
        </a>
      </div>
    </div>
  );
};

const styles = {
  card: {
    position: "fixed",
    right: 20,
    bottom: 20,
    zIndex: 9999,
    width: "calc(100% - 40px)",
    maxWidth: 340,
    display: "flex",
    gap: 12,
    padding: 16,
    border: "1px solid #293451",
    borderRadius: 16,
    background: "#10182b",
    color: "#f1f5ff",
    fontFamily: "Arial, Helvetica, sans-serif",
    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.45)",
  },
  close: {
    position: "absolute",
    top: 8,
    right: 10,
    border: "none",
    background: "transparent",
    color: "#8793ad",
    fontSize: 14,
    cursor: "pointer",
  },
  logo: {
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: 12,
    background: "linear-gradient(135deg, #6366f1, #a855f7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    fontWeight: 800,
  },
  body: { paddingRight: 14 },
  title: { fontSize: 14, marginBottom: 5 },
  text: { color: "#aab5cb", fontSize: 12, lineHeight: 1.5, marginBottom: 12 },
  button: {
    display: "inline-block",
    padding: "8px 14px",
    borderRadius: 8,
    background: "linear-gradient(135deg, #6366f1, #9333ea)",
    color: "white",
    fontWeight: 700,
    fontSize: 12,
    textDecoration: "none",
  },
};

export default ExtensionNotice;