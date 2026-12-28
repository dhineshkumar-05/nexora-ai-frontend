import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  GraduationCap,
  Sparkles,
  BookOpen,
  Star,
  Clock3,
  ExternalLink,
  Award,
  ArrowUpRight,
  SearchX,
} from "lucide-react";

import AppSidebar from "../Components/AppSidebar";
import CategoryBanner from "../Components/CategoryBanner";
import coursesBanner from "../assets/courses-banner.jpg";
import "./Courses.css";

// Words typed in the search placeholder
const SEARCH_WORDS = [
  "React development",
  "Python for beginners",
  "data science",
  "UI/UX design",
  "machine learning",
];

// Quick suggestion chips under the search bar
const SUGGESTIONS = [
  "React",
  "Python",
  "Data Science",
  "UI/UX Design",
  "Machine Learning",
];

const Courses = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [typed, setTyped] = useState("");

  // Browser search history states
  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Fetch course-related browser searches
  useEffect(() => {
    const fetchCourseSearches = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setHistoryLoading(true);

        const response = await fetch(
          "http://localhost:5000/api/search/history?category=courses",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch browser searches.",
          );
        }

        setBrowserSearches(result.data || []);
      } catch (error) {
        console.error("Course browser search history error:", error);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchCourseSearches();
  }, [navigate]);

  // Scroll reveal (fail-safe): only sections that start below the fold are
  // hidden, and they are shown again as soon as they scroll into view.
  useEffect(() => {
    const items = document.querySelectorAll(".courses-main .reveal");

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
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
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

  // Search courses (used by the form and the suggestion chips)
  const runSearch = async (rawQuery) => {
    const query = rawQuery.trim();

    if (!query) {
      setError("Please enter a course name or skill.");
      setCourses([]);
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
      setCourses([]);
      setHasSearched(true);

      const response = await fetch("http://localhost:5000/api/courses/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch courses.");
      }

      setCourses(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Courses search error:", error);
      setError(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(searchQuery);
  };

  const formatLabel = (value) => {
    if (!value || typeof value !== "string") return "Not specified";

    return value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="courses-layout">
      {/* Shared sidebar (same on every page) */}
      <AppSidebar />

      {/* Main Content */}
      <main className="courses-main">
        <CategoryBanner image={coursesBanner}>
          <header className="courses-page-header">
            <div>
              <h2>
                <button
                  type="button"
                  className="courses-back"
                  onClick={() => navigate("/dashboard")}
                  aria-label="Back to dashboard"
                >
                  <ArrowLeft size={20} />
                </button>
                Courses
              </h2>

              <p>Discover courses that help you grow your skills</p>
            </div>
          </header>
        </CategoryBanner>

        {/* Search Section */}
        <section
          className="courses-search-section reveal"
          data-loading={loading ? "true" : undefined}
        >
          <div className="courses-search-heading">
            <h2>Explore Your Next Learning Journey</h2>
            <p>
              Find online courses and develop the skills you need for your
              future.
            </p>
          </div>

          <form className="courses-search" onSubmit={handleSearch}>
            <div className="courses-search-input">
              <Search size={19} />

              <input
                type="text"
                placeholder={
                  typed
                    ? `Search ${typed}`
                    : "Search courses, technologies or skills..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading}>
              <Search size={18} />
              {loading ? "Searching..." : "Search Courses"}
            </button>
          </form>

          <div className="courses-chips" aria-label="Quick suggestions">
            <span>Popular:</span>

            {SUGGESTIONS.map((item, index) => (
              <button
                type="button"
                key={item}
                className="courses-chip"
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
        </section>

        {/* Results */}
        <section className="courses-results reveal">
          <div className="courses-results-heading">
            <div>
              <h3>
                <Sparkles size={19} />
                Recommended Courses
              </h3>

              <p key={`${hasSearched}-${courses.length}`}>
                {hasSearched
                  ? `${courses.length} courses found`
                  : "Search to discover courses matching your interests."}
              </p>
            </div>
          </div>

          {loading ? (
            <div aria-busy="true">
              <p className="courses-loading-text" role="status">
                <GraduationCap size={16} />
                Finding courses...
              </p>

              <div className="courses-grid">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    className="course-card course-card-skeleton"
                    style={{ "--i": n }}
                    key={n}
                  >
                    <div className="skeleton course-skeleton-image" />

                    <div className="course-card-info">
                      <div className="skeleton skeleton-line short" />
                      <div className="skeleton skeleton-line wide" />
                      <div className="skeleton skeleton-line" />
                      <div className="skeleton skeleton-line short" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="courses-empty courses-error">
              <h3>{error}</h3>
              <p>Please check your search and try again.</p>
            </div>
          ) : courses.length > 0 ? (
            <div className="courses-grid">
              {courses.map((course, index) => (
                <article
                  className="course-card"
                  style={{ "--i": index }}
                  key={course.id || course.courseLink || index}
                >
                  {/* Course Image */}
                  <div className="course-image">
                    {course.image ? (
                      <img
                        src={course.image}
                        alt={course.title || "Course"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="course-image-placeholder">
                        <GraduationCap size={45} />
                      </div>
                    )}

                    {course.free === true && (
                      <span className="course-free-badge">Free</span>
                    )}
                  </div>

                  {/* Course Information */}
                  <div className="course-card-info">
                    <p className="course-provider">
                      <BookOpen size={15} />
                      {course.provider || "Online Learning"}
                    </p>

                    <h3>{course.title || "Untitled Course"}</h3>

                    {course.rating !== null && course.rating !== undefined && (
                      <div className="course-rating">
                        <Star size={16} />
                        <strong>{course.rating}</strong>

                        {course.ratingCount > 0 && (
                          <span>
                            (
                            {Number(course.ratingCount).toLocaleString("en-IN")}{" "}
                            ratings)
                          </span>
                        )}
                      </div>
                    )}

                    <div className="course-details">
                      <span>
                        <Award size={15} />
                        {formatLabel(course.level)}
                      </span>

                      <span>
                        <Clock3 size={15} />
                        {formatLabel(course.duration)}
                      </span>
                    </div>

                    <p className="course-description">
                      {course.description ||
                        "Explore this course to learn new skills and expand your knowledge."}
                    </p>

                    {Array.isArray(course.skills) &&
                      course.skills.length > 0 && (
                        <div className="course-skills">
                          {course.skills
                            .slice(0, 3)
                            .map((skill, skillIndex) => (
                              <span key={skillIndex}>
                                {typeof skill === "string"
                                  ? skill
                                  : skill.name || skill.skill_name || "Skill"}
                              </span>
                            ))}
                        </div>
                      )}
                  </div>

                  {/* Footer */}
                  <div className="course-card-footer">
                    {course.courseLink ? (
                      <a
                        href={course.courseLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="course-explore-btn"
                      >
                        Explore Course
                        <ExternalLink size={16} />
                      </a>
                    ) : (
                      <span className="course-link-unavailable">
                        Course link unavailable
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="courses-empty">
              <GraduationCap size={42} />

              <h3>
                {hasSearched
                  ? "No courses found"
                  : "Start Your Learning Journey"}
              </h3>

              <p>
                {hasSearched
                  ? "Try another course name or technology."
                  : "Search for React, JavaScript, Python or any skill you want to learn."}
              </p>
            </div>
          )}
        </section>

        {/* Browser Search History */}
        <section className="browser-searches reveal">
          <h3>Your Browser Searches</h3>

          <p>Course searches captured from Google Chrome.</p>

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
              <p>No course searches found yet.</p>
              <span>
                Search for a course on Google Chrome with the Nexora AI
                extension connected and it will show up here.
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

export default Courses;