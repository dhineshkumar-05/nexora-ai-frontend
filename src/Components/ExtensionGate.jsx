import React, { useEffect, useState } from "react";

// Change this to your Chrome Web Store link when the extension is published
const INSTALL_URL = "https://chromewebstore.google.com/";

const isInstalled = () =>
  document.documentElement.getAttribute("data-nexora-extension") === "installed";

const ExtensionGate = ({ children }) => {
  const [installed, setInstalled] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let tries = 0;

    const timer = setInterval(() => {
      tries += 1;

      if (isInstalled()) {
        setInstalled(true);
        setChecked(true);
        clearInterval(timer);
      } else if (tries >= 4) {
        // Not found after 2 seconds, show the popup
        setChecked(true);
      }
    }, 500);

    return () => clearInterval(timer);
  }, []);

  const showPopup = checked && !installed;

  return (
    <>
      {children}

      {showPopup && (
        <div style={styles.overlay}>
          <div style={styles.popup} role="dialog" aria-modal="true">
            <div style={styles.logo}>N</div>

            <h3 style={styles.title}>Extension required</h3>

            <p style={styles.text}>
              Please install and enable the Nexora AI extension to use this
              website.
            </p>

            <a
              href={INSTALL_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.button}
            >
              Install extension
            </a>

            <p style={styles.hint}>
              Already installed? Turn it on in <b>chrome://extensions</b>, then
              refresh.
            </p>

            <button
              type="button"
              style={styles.refresh}
              onClick={() => window.location.reload()}
            >
              Refresh page
            </button>
          </div>
        </div>
      )}
    </>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    background: "rgba(5, 8, 20, 0.6)",
    backdropFilter: "blur(4px)",
  },
  popup: {
    width: "100%",
    maxWidth: 340,
    padding: 26,
    textAlign: "center",
    border: "1px solid #293451",
    borderRadius: 18,
    background: "#10182b",
    color: "#f1f5ff",
    fontFamily: "Arial, Helvetica, sans-serif",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
  },
  logo: {
    width: 44,
    height: 44,
    margin: "0 auto 12px",
    borderRadius: 13,
    background: "linear-gradient(135deg, #6366f1, #a855f7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
    fontWeight: 800,
  },
  title: { fontSize: 17, marginBottom: 8 },
  text: { color: "#aab5cb", fontSize: 13, lineHeight: 1.6, marginBottom: 18 },
  button: {
    display: "block",
    padding: "11px 18px",
    borderRadius: 10,
    background: "linear-gradient(135deg, #6366f1, #9333ea)",
    color: "white",
    fontWeight: 700,
    fontSize: 13,
    textDecoration: "none",
  },
  hint: { color: "#8793ad", fontSize: 11, lineHeight: 1.6, marginTop: 14 },
  refresh: {
    marginTop: 10,
    padding: "8px 16px",
    borderRadius: 8,
    border: "1px solid #35415e",
    background: "transparent",
    color: "#cbd5e1",
    fontSize: 12,
    cursor: "pointer",
  },
};

export default ExtensionGate;