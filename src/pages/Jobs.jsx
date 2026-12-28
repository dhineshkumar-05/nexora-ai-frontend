import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  BriefcaseBusiness,
  Sparkles,
  MapPin,
  Building2,
  Wallet,
  ExternalLink,
  ArrowUpRight,
  SearchX,
} from "lucide-react";

import AppSidebar from "../Components/AppSidebar";
import CategoryBanner from "../Components/CategoryBanner";
import jobsBanner from "../assets/jobs-banner.jpg";
import "./Jobs.css";

// Words typed in the search placeholder
const SEARCH_WORDS = [
  "frontend developer",
  "data analyst",
  "React developer",
  "UI/UX designer",
  "Python developer",
];

// Quick suggestions
const ROLE_SUGGESTIONS = [
  "Frontend Developer",
  "Data Analyst",
  "Python Developer",
  "UI/UX Designer",
  "Full Stack Developer",
];

const CITY_SUGGESTIONS = [
  "Coimbatore",
  "Chennai",
  "Bengaluru",
  "Hyderabad",
  "Remote",
];

// City names a user may type inside the search box
const CITY_ALIASES = {
  coimbatore: "Coimbatore",
  kovai: "Coimbatore",
  chennai: "Chennai",
  bengaluru: "Bengaluru",
  bangalore: "Bengaluru",
  hyderabad: "Hyderabad",
  remote: "Remote",
};

const CITY_REGEX = new RegExp(
  `\\b(?:(?:in|at|near)\\s+)?(${Object.keys(CITY_ALIASES).join("|")})\\b`,
  "i"
);

// Separate the city from the job keywords
const parseQuery = (raw) => {
  const match = raw.match(CITY_REGEX);
  const city = match ? CITY_ALIASES[match[1].toLowerCase()] : "";

  const query = raw
    .replace(CITY_REGEX, " ")
    .replace(/\b(jobs?|vacanc(y|ies)|openings?|hiring)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { query, city };
};

const Jobs = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("Coimbatore");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [typed, setTyped] = useState("");
  const [currentTime] = useState(() => Date.now());

  // Browser search history states
  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Fetch job-related browser searches
  useEffect(() => {
    const fetchJobSearches = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/search/history?category=jobs",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch browser searches."
          );
        }

        setBrowserSearches(result.data || []);
      } catch (error) {
        console.error("Job browser search history error:", error);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchJobSearches();
  }, [navigate]);

  // Scroll reveal
  useEffect(() => {
    const items = document.querySelectorAll(".jobs-main .reveal");

    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-hidden");
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
    );

    items.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
        el.classList.add("reveal-hidden");
      }

      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Typing placeholder for the search bar
  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || searchQuery) return undefined;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const word = SEARCH_WORDS[wordIndex];

      if (!deleting) {
        charIndex += 1;
        setTyped(word.slice(0, charIndex));

        if (charIndex === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1400);
          return;
        }

        timer = setTimeout(tick, 85);
      } else {
        charIndex -= 1;
        setTyped(word.slice(0, charIndex));

        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % SEARCH_WORDS.length;
          timer = setTimeout(tick, 300);
          return;
        }

        timer = setTimeout(tick, 45);
      }
    };

    timer = setTimeout(tick, 600);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search jobs
  const runSearch = async (rawQuery) => {
    const { query, city } = parseQuery(rawQuery);

    if (city) setLocation(city);

    if (!query) {
      setError("Please enter a job title or skill.");
      setJobs([]);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setJobs([]);
      setHasSearched(true);

      const response = await fetch("http://localhost:5000/api/jobs/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          location: city || location.trim() || "India",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch jobs.");
      }

      setJobs(result.data || []);
    } catch (error) {
      console.error("Jobs search error:", error);
      setError(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(searchQuery);
  };

  // Format salary received from the backend
  const formatSalary = (salary) => {
    if (!salary || salary === "Not specified") {
      return "Salary not disclosed";
    }

    return salary;
  };

  // Get job match quality
  const getMatchDetails = (score) => {
    const matchScore = Number(score) || 0;

    if (matchScore >= 80) {
      return { label: "Excellent Match", className: "excellent" };
    }

    if (matchScore >= 60) {
      return { label: "Good Match", className: "good" };
    }

    if (matchScore >= 40) {
      return { label: "Moderate Match", className: "moderate" };
    }

    return { label: "Low Match", className: "low" };
  };

  // Format job source
  const formatSource = (source) => {
    return source || "Unknown Source";
  };

  const formatDate = (date) => {
    if (!date || date === "Not specified") {
      return "Date unavailable";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // "New" badge for jobs posted in the last 3 days
  const isNewJob = (date) => {
    if (!date || date === "Not specified") return false;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return false;

    const days = (currentTime - parsedDate.getTime()) / (1000 * 60 * 60 * 24);

    return days >= 0 && days <= 3;
  };

  return (
    <div className="jobs-layout">
      {/* Shared sidebar (same on every page) */}
      <AppSidebar />

      {/* Main Content */}
      <main className="jobs-main">
        <CategoryBanner image={jobsBanner}>
          <header className="jobs-page-header">
            <div>
              <h2>
                <button
                  type="button"
                  className="jobs-back"
                  onClick={() => navigate("/dashboard")}
                  aria-label="Back to dashboard"
                >
                  <ArrowLeft size={20} />
                </button>
                Jobs
              </h2>

              <p>Discover opportunities that match your skills</p>
            </div>
          </header>
        </CategoryBanner>

        {/* Search Section */}
        <section
          className="jobs-search-section reveal"
          data-loading={loading ? "true" : undefined}
        >
          <div className="jobs-search-heading">
            <h2>Find Your Next Opportunity</h2>
            <p>
              Explore real job openings and take the next step in your career.
            </p>
          </div>

          <form className="jobs-search" onSubmit={handleSearch}>
            <div className="jobs-search-input">
              <Search size={19} />

              <input
                type="text"
                placeholder={
                  typed
                    ? `Search ${typed}`
                    : "Job title, skills or keywords..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="jobs-location-input">
              <MapPin size={19} />

              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading}>
              <Search size={18} />
              {loading ? "Searching..." : "Search Jobs"}
            </button>
          </form>

          <div className="jobs-chips" aria-label="Popular roles">
            <span>Popular:</span>

            {ROLE_SUGGESTIONS.map((item, index) => (
              <button
                type="button"
                key={item}
                className="jobs-chip"
                style={{ "--i": index }}
                disabled={loading}
                onClick={() => {
                  setSearchQuery(item);
                  runSearch(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="jobs-chips" aria-label="Popular locations">
            <span>Location:</span>

            {CITY_SUGGESTIONS.map((city, index) => (
              <button
                type="button"
                key={city}
                className={`jobs-chip ${
                  location.trim().toLowerCase() === city.toLowerCase()
                    ? "active"
                    : ""
                }`}
                style={{ "--i": index + 5 }}
                onClick={() => setLocation(city)}
              >
                <MapPin size={12} />
                {city}
              </button>
            ))}
          </div>
        </section>

        {/* Results */}
        <section className="jobs-results reveal">
          <div className="jobs-results-heading">
            <div>
              <h3>
                <Sparkles size={19} />
                Job Opportunities
              </h3>

              <p key={`${hasSearched}-${jobs.length}`}>
                {hasSearched
                  ? `${jobs.length} jobs found`
                  : "Search to discover available opportunities."}
              </p>
            </div>
          </div>

          {loading ? (
            <div aria-busy="true">
              <p className="jobs-loading-text" role="status">
                <BriefcaseBusiness size={16} />
                Finding opportunities...
              </p>

              <div className="jobs-grid">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    className="job-card job-card-skeleton"
                    style={{ "--i": n }}
                    key={n}
                  >
                    <div className="job-card-top">
                      <div className="skeleton job-skeleton-icon" />
                      <div className="skeleton skeleton-pill" />
                    </div>

                    <div className="skeleton skeleton-line wide" />
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line short" />
                    <div className="skeleton skeleton-line" />
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="jobs-empty jobs-error">
              <h3>{error}</h3>
              <p>Please check your search and try again.</p>
            </div>
          ) : jobs.length > 0 ? (
            <div className="jobs-grid">
              {jobs.map((job, index) => {
                const matchDetails = getMatchDetails(job.matchScore);

                return (
                  <article
                    className="job-card"
                    style={{ "--i": index }}
                    key={job.id || index}
                  >
                    <div className="job-card-top">
                      <div className="job-company-icon">
                        <Building2 size={23} />
                      </div>

                      <div className="job-meta">
                        {isNewJob(job.postedDate) && (
                          <span className="job-new-badge">
                            <i />
                            New
                          </span>
                        )}

                        <span className="job-date">
                          {formatDate(job.postedDate)}
                        </span>
                      </div>
                    </div>

                    {/* Job Match Score */}
                    <div className="job-match-section">
                      <span
                        className={`job-match-badge ${matchDetails.className}`}
                      >
                        <Sparkles size={13} />
                        {Number(job.matchScore) || 0}% Match
                      </span>

                      <span className="job-match-label">
                        {matchDetails.label}
                      </span>
                    </div>

                    <div className="job-card-info">
                      <h3>{job.title}</h3>

                      <p className="job-company">
                        <Building2 size={15} />
                        {job.company}
                      </p>

                      <p className="job-location">
                        <MapPin size={15} />
                        {job.location}
                      </p>

                      <div className="job-salary">
                        <Wallet size={16} />
                        {formatSalary(job.salary)}
                      </div>

                      {/* Job Source */}
                      <div className="job-source">
                        <span>Source:</span>
                        <strong>{formatSource(job.source)}</strong>
                      </div>

                      <p className="job-description">
                        {job.description || "No description available."}
                      </p>
                    </div>

                    <div className="job-card-footer">
                      {job.applyLink ? (
                        <a
                          href={job.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="job-apply-btn"
                        >
                          Apply Now
                          <ExternalLink size={16} />
                        </a>
                      ) : (
                        <span className="job-link-unavailable">
                          Apply link unavailable
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="jobs-empty">
              <BriefcaseBusiness size={40} />

              <h3>
                {hasSearched ? "No jobs found" : "Start Your Job Search"}
              </h3>

              <p>
                {hasSearched
                  ? "Try another job keyword or location."
                  : "Enter a job title and location to find real job opportunities."}
              </p>
            </div>
          )}
        </section>

        {/* Browser Search History */}
        <section className="browser-searches reveal">
          <h3>Your Browser Searches</h3>

          <p>Job searches captured from Google Chrome.</p>

          {historyLoading ? (
            <div className="browser-list" aria-busy="true">
              {[0, 1, 2].map((n) => (
                <div className="browser-item" key={n}>
                  <div className="skeleton-lines">
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line short" />
                  </div>
                  <div className="skeleton skeleton-pill" />
                </div>
              ))}
            </div>
          ) : browserSearches.length === 0 ? (
            <div className="browser-empty">
              <div className="browser-empty-icon">
                <SearchX size={26} />
              </div>

              <p>No job searches found yet.</p>

              <span>
                Search for a job on Google Chrome with the Nexora AI extension
                connected and it will show up here.
              </span>
            </div>
          ) : (
            <div className="browser-list">
              {browserSearches.map((search, index) => (
                <div
                  className="browser-item"
                  style={{ "--i": index }}
                  key={search._id}
                >
                  <div className="browser-item-details">
                    <h4>{search.query}</h4>

                    <p>
                      {search.source || "Google"}
                      {" · "}
                      {search.searchedAt
                        ? new Date(search.searchedAt).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="jobs-chip"
                    disabled={loading}
                    onClick={() => {
                      setSearchQuery(search.query);
                      runSearch(search.query);
                    }}
                  >
                    Search here
                  </button>

                  {search.pageUrl && (
                    <a
                      href={search.pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Google Search <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Jobs;