import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import "./InfoPopup.css";

const EMAIL = "dhineshkumar09092005@gmail.com";
const UPDATED = "17 December 2026";

// Opens the visitor's email app with the message filled in
const openMail = (subject, body) => {
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
};

const Sections = ({ items }) =>
  items.map(([heading, text]) => (
    <section key={heading}>
      <h3>{heading}</h3>
      <p>{text}</p>
    </section>
  ));

const ContactForm = () => {
  const [form, setForm] = useState({ name: "", message: "" });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    openMail(`Message from ${form.name}`, form.message);
  };

  return (
    <>
      <p>
        Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <form className="info-form" onSubmit={submit}>
        <label>
          Your name
          <input name="name" value={form.name} onChange={change} required />
        </label>
        <label>
          Message
          <textarea name="message" rows="4" value={form.message} onChange={change} required />
        </label>
        <button type="submit">Open in email app</button>
      </form>
    </>
  );
};

const FeedbackForm = () => {
  const [form, setForm] = useState({ type: "Suggestion", rating: "5", message: "" });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    openMail(
      `Nexora AI feedback: ${form.type}`,
      `Rating: ${form.rating}/5\n\n${form.message}`,
    );
  };

  return (
    <form className="info-form" onSubmit={submit}>
      <label>
        Type
        <select name="type" value={form.type} onChange={change}>
          <option>Suggestion</option>
          <option>Bug report</option>
          <option>Compliment</option>
        </select>
      </label>
      <label>
        Rating
        <select name="rating" value={form.rating} onChange={change}>
          {["5", "4", "3", "2", "1"].map((n) => (
            <option key={n} value={n}>{n} out of 5</option>
          ))}
        </select>
      </label>
      <label>
        Feedback
        <textarea name="message" rows="4" value={form.message} onChange={change} required />
      </label>
      <button type="submit">Open in email app</button>
    </form>
  );
};

const CONTENT = {
  about: {
    title: "About us",
    intro: "Nexora AI helps you discover things worth your time, all in one place.",
    body: (
      <Sections
        items={[
          ["What we do", "Explore movies, jobs, courses, products, books, recipes and music from a single dashboard."],
          ["How it works", "Connect our browser extension and Nexora AI can use your Google searches to suggest things related to your interests."],
          ["Our goal", "To cut down the time you spend jumping between sites to find what you need."],
        ]}
      />
    ),
  },
  contact: {
    title: "Contact us",
    intro: "Questions, problems or ideas? Send us a message.",
    body: <ContactForm />,
  },
  privacy: {
    title: "Privacy policy",
    intro: "This explains what Nexora AI collects, why, and the choices you have.",
    updated: true,
    body: (
      <Sections
        items={[
          ["What we collect", "Your account details, the searches sent by the browser extension after you connect it, your notifications, and any feedback you send us."],
          ["How we use it", "To sign you in, show your recent searches, recommend content and send you notifications."],
          ["Browser storage", "We store a login token in your browser so you stay signed in."],
          ["Sharing", "We do not sell your personal data. Links you open on other websites follow those sites' own policies."],
          ["Your choices", "You can remove the extension at any time to stop it sending new searches. Email us to ask for a copy of your data or to delete it."],
          ["Contact", `Questions about privacy: ${EMAIL}`],
        ]}
      />
    ),
  },
  terms: {
    title: "Terms of service",
    intro: "By using Nexora AI, you agree to these terms.",
    updated: true,
    body: (
      <Sections
        items={[
          ["Your account", "Give accurate information, keep your password safe and tell us if someone else uses your account."],
          ["Acceptable use", "Do not break the law, attack or overload the service, access other people's data or copy the platform without permission."],
          ["Recommendations", "Suggestions are for information only. Check jobs, courses, products and recipes (including allergens) yourself before relying on them."],
          ["Third-party content", "We may link to other websites. We are not responsible for their content, prices or availability."],
          ["Availability", "The service is provided as is. Features may change, pause or be removed."],
          ["Ending access", "We may suspend accounts that break these terms."],
          ["Changes", "We may update these terms. Continuing to use the service means you accept the new version."],
        ]}
      />
    ),
  },
  feedback: {
    title: "Send feedback",
    intro: "Tell us what works and what we should fix.",
    body: <FeedbackForm />,
  },
};

const InfoPopup = ({ type, onClose }) => {
  const dialogRef = useRef(null);
  const page = CONTENT[type];
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [type]);

  if (!page) return null;

  return (
    <dialog
      ref={dialogRef}
      className={closing ? "info-popup closing" : "info-popup"}
      aria-labelledby="info-popup-title"
      onClose={onClose}
      // Esc: play the slide-out first
      onCancel={(e) => {
        e.preventDefault();
        setClosing(true);
      }}
      // close for real once the slide-out has finished
      onAnimationEnd={(e) => {
        if (closing && e.target === e.currentTarget) e.currentTarget.close();
      }}
      // a click on the dark backdrop closes the popup
      onClick={(e) => e.target === e.currentTarget && setClosing(true)}
    >
      <div className="info-popup-box">
        <header className="info-popup-header">
          <h2 id="info-popup-title">{page.title}</h2>
          <button type="button" onClick={() => setClosing(true)} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        <div className="info-popup-body">
          <p>{page.intro}</p>
          {page.updated && <p className="info-date">Last updated: {UPDATED}</p>}
          {page.body}
        </div>
      </div>
    </dialog>
  );
};

export default InfoPopup;