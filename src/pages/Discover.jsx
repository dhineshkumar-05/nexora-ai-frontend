import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  BookOpen,
  UtensilsCrossed,
  Music,
  ArrowUpRight,
  RefreshCw,
  SearchX,
  ImageOff,
  Star,
} from "lucide-react";

// Reuses the glass layout, search bar, chips, history and card styles
import AppSidebar from "../Components/AppSidebar";
// import { searchDiscover } from "../services/discoverService";
import "./Products.css";
import "./Discover.css";

import CategoryBanner from "../Components/CategoryBanner";
import booksBanner from "../assets/books-banner.jpg";
import recipesBanner from "../assets/recipes-banner.jpg";
import musicBanner from "../assets/music-banner.jpg";

const BANNERS = {
  books: booksBanner,
  recipes: recipesBanner,
  music: musicBanner,
};

const API_BASE = "http://localhost:5000/api";

const MEALDB = "https://www.themealdb.com/api/json/v1/1";

const getMeals = async (path) => {
  const response = await fetch(`${MEALDB}/${path}`);
  if (!response.ok) throw new Error("Unable to fetch recipes.");
  const data = await response.json();
  return Array.isArray(data.meals) ? data.meals : [];
};

const searchRecipes = async (query) => {
  const [byName, byIngredient] = await Promise.all([
    getMeals(`search.php?s=${encodeURIComponent(query)}`),
    getMeals(`filter.php?i=${encodeURIComponent(query.replace(/\s+/g, "_"))}`),
  ]);

  const meals = new Map();

  [...byName, ...byIngredient].forEach((meal) => {
    if (meals.has(meal.idMeal)) return;

    meals.set(meal.idMeal, {
      id: meal.idMeal,
      title: meal.strMeal,
      subtitle: [meal.strArea, meal.strCategory].filter(Boolean).join(" · "),
      image: meal.strMealThumb,
      url: meal.strSource || meal.strYoutube || `https://www.themealdb.com/meal/${meal.idMeal}`,
      source: "TheMealDB",
    });
  });

  return [...meals.values()].slice(0, 24);
};

const searchDiscover = async (category, query, token) => {
  if (category === "recipes") return searchRecipes(query);

  const response = await fetch(`${API_BASE}/discover/${category}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch results.");
  }

  return result.data || [];
};
/* ---------------------------------------------
   One entry per category. To add a new category,
   add it here, in discoverService.js, and in Components/AppSidebar.jsx.
--------------------------------------------- */
const CATEGORIES = {
  books: {
    title: "Books",
    tagline: "Find books by title, author or topic",
    heading: "Find Your Next Read",
    description:
      "Search millions of books and see authors, covers and subjects in one place.",
    icon: BookOpen,
    words: ["atomic habits", "harry potter", "python programming", "sci-fi novels"],
    suggestions: ["Atomic Habits", "Harry Potter", "Python programming", "Self help"],
    emptyHint: "Try a different title, author or topic.",
  },
  recipes: {
    title: "Recipes",
    tagline: "Find recipes by dish or ingredient",
    heading: "Find Something To Cook",
    description:
      "Search by dish name or by an ingredient you already have at home.",
    icon: UtensilsCrossed,
    words: ["chicken curry", "pasta", "paneer", "chocolate cake"],
    suggestions: ["Chicken", "Pasta", "Biryani", "Cake", "Salad"],
    emptyHint: "Try a simpler word, such as an ingredient like chicken or rice.",
  },
  music: {
    title: "Music",
    tagline: "Find songs and artists",
    heading: "Find Your Next Song",
    description: "Search songs, artists and albums and open them in Apple Music.",
    icon: Music,
    words: ["arijit singh", "ar rahman", "lofi beats", "taylor swift"],
    suggestions: ["Arijit Singh", "A. R. Rahman", "Lofi", "Taylor Swift"],
    emptyHint: "Try an artist name or a song title.",
  },
};

/* ---------------------------------------------
   Single result card
--------------------------------------------- */
const ItemCard = ({ item, FallbackIcon }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <a
      className="product-card"
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="product-image">
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <FallbackIcon size={30} />
        )}

        <span className="product-source">{item.source}</span>
      </div>

      <div className="product-info">
        <h4>{item.title}</h4>

        {item.subtitle && <p className="item-subtitle">{item.subtitle}</p>}
        {item.detail && <p className="item-detail">{item.detail}</p>}

        {item.tags && item.tags.length > 0 && (
          <div className="item-tags">
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {item.rating && (
          <span className="product-rating">
            <Star size={12} /> {item.rating}
          </span>
        )}
      </div>
    </a>
  );
};

const Discover = ({ category }) => {
  const navigate = useNavigate();
  const config = CATEGORIES[category];

  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");

  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState([]);

  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Reset the page when switching between categories (e.g. /books -> /music)
  useEffect(() => {
    setResults([]);
    setHasSearched(false);
    setError("");
    setTyped("");

    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");
    setSearchQuery(query && query.trim() ? query.trim() : "");
  }, [category]);

  // Browser search history for this category
  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setHistoryLoading(true);

        const response = await fetch(
          `${API_BASE}/search/history?category=${category}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to fetch searches.");
        }

        setBrowserSearches(result.data || []);
      } catch (err) {
        console.error("Browser search history error:", err);
        setBrowserSearches([]);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchHistory();
  }, [category, navigate]);

  // Scroll reveal
  useEffect(() => {
    const items = document.querySelectorAll(".products-main .reveal");

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Typing placeholder
  useEffect(() => {
    const reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || searchQuery || !config) return undefined;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const word = config.words[wordIndex];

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
          wordIndex = (wordIndex + 1) % config.words.length;
          timer = setTimeout(tick, 300);
          return;
        }

        timer = setTimeout(tick, 45);
      }
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [searchQuery, config]);

  const runSearch = async (query) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setSearching(true);
    setHasSearched(true);
    setResults([]);

    try {
      setResults(await searchDiscover(category, query, token));
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setError("Please enter something to search for.");
      return;
    }

    runSearch(query);
  };

  if (!config) {
    return null;
  }

  const CategoryIcon = config.icon;

  return (
    <div className={`products-layout discover-page ${category}`}>
      {/* Shared sidebar (same on every page) */}
      <AppSidebar />

      {/* Main Content */}
      <main className="products-main">
        <header className="products-page-header">
          <div>
            <h2>
              <button
                type="button"
                className="products-back"
                onClick={() => navigate("/dashboard")}
                aria-label="Back to dashboard"
              >
                <ArrowLeft size={20} />
              </button>
              {config.title}
            </h2>

            <p>{config.tagline}</p>
          </div>
        </header>

        {/* Search Section */}
        <section className="products-search-section reveal">
          <div className="products-search-heading">
            <h2>{config.heading}</h2>
            <p>{config.description}</p>
          </div>

          <form className="products-search" onSubmit={handleSearch}>
            <div className="products-search-input">
              <Search size={19} />

              <input
                type="text"
                placeholder={
                  typed
                    ? `Search ${typed}`
                    : `Search ${config.title.toLowerCase()}...`
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setError("");
                }}
              />
            </div>

            <button type="submit" disabled={searching}>
              {searching ? (
                <>
                  <RefreshCw size={18} className="products-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={18} />
                  Search {config.title.toLowerCase()}
                </>
              )}
            </button>
          </form>

          <div className="products-chips" aria-label="Quick suggestions">
            <span>Try:</span>

            {config.suggestions.map((item, index) => (
              <button
                type="button"
                key={item}
                className={`products-chip ${
                  searchQuery.trim().toLowerCase() === item.toLowerCase()
                    ? "active"
                    : ""
                }`}
                style={{ "--i": index }}
                onClick={() => {
                  setSearchQuery(item);
                  setError("");
                }}
              >
                {item}
              </button>
            ))}
          </div>

          {error && <p className="products-error">{error}</p>}
        </section>

        {/* Results */}
        {hasSearched && (
          <section className="products-results">
            <div className="products-results-header">
              <h3>
                {searching ? "Searching..." : `${results.length} results found`}
              </h3>
            </div>

            {searching ? (
              <div className="product-grid" aria-busy="true">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <div className="product-card" key={n}>
                    <div className="product-image skeleton" />
                    <div className="product-info">
                      <div className="skeleton skeleton-line" />
                      <div className="skeleton skeleton-line short" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="browser-empty">
                <div className="browser-empty-icon">
                  <SearchX size={26} />
                </div>
                <p>No results found.</p>
                <span>{config.emptyHint}</span>
              </div>
            ) : (
              <div className="product-grid">
                {results.map((item, index) => (
                  <ItemCard
                    key={`${item.id}-${index}`}
                    item={item}
                    FallbackIcon={CategoryIcon}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Browser Search History */}
        <section className="browser-searches reveal">
          <h3>Your Browser Searches</h3>

          <p>
            {config.title} searches captured from Google Chrome.
          </p>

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
                <ImageOff size={26} />
              </div>
              <p>No {config.title.toLowerCase()} searches found yet.</p>
              <span>
                Search on Google Chrome with the Nexora AI extension connected
                and it will show up here.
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

                  <div className="browser-item-actions">
                    <button
                      type="button"
                      className="browser-item-search"
                      onClick={() => {
                        setSearchQuery(search.query);
                        runSearch(search.query);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Find {config.title.toLowerCase()}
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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Discover;