import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  UtensilsCrossed,
  Music,
  Clapperboard,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  Search,
  ArrowUpRight,
} from "lucide-react";
import "./RecentSearchCarousel.css";

const API_BASE = "http://localhost:5000/api";
const MEALDB = "https://www.themealdb.com/api/json/v1/1";

const CATEGORY_INFO = {
  books: { label: "Books", icon: BookOpen, path: "/books", recs: true },
  recipes: { label: "Recipes", icon: UtensilsCrossed, path: "/recipes", recs: true },
  music: { label: "Music", icon: Music, path: "/music", recs: true },
  movies: { label: "Movies", icon: Clapperboard, path: "/movies", recs: true },
  jobs: { label: "Jobs", icon: BriefcaseBusiness, path: "/jobs", recs: false },
  courses: { label: "Courses", icon: GraduationCap, path: "/courses", recs: false },
  products: { label: "Products", icon: ShoppingBag, path: "/products", recs: false },
};

const MAX_SEARCHES = 8;
const MAX_RECS = 3;

// Works with "books", "Books", "book"
const getCategory = (search) => {
  const raw = String(search.category || search.type || "").trim().toLowerCase();
  if (CATEGORY_INFO[raw]) return raw;
  if (CATEGORY_INFO[`${raw}s`]) return `${raw}s`;
  return "";
};

/* ---------- Recommendation fetchers ---------- */
const getMeals = async (path) => {
  const response = await fetch(`${MEALDB}/${path}`);
  if (!response.ok) return [];
  const data = await response.json();
  return Array.isArray(data.meals) ? data.meals : [];
};

const fetchRecipes = async (query) => {
  const [byName, byIngredient] = await Promise.all([
    getMeals(`search.php?s=${encodeURIComponent(query)}`),
    getMeals(`filter.php?i=${encodeURIComponent(query.replace(/\s+/g, "_"))}`),
  ]);

  const seen = new Set();
  const items = [];

  [...byName, ...byIngredient].forEach((meal) => {
    if (seen.has(meal.idMeal)) return;
    seen.add(meal.idMeal);
    items.push({
      id: meal.idMeal,
      title: meal.strMeal,
      image: meal.strMealThumb,
      url:
        meal.strSource ||
        meal.strYoutube ||
        `https://www.themealdb.com/meal/${meal.idMeal}`,
    });
  });

  return items;
};

// Movies come from your own backend (TMDB), the same as the Movies page
const fetchMovies = async (query, token) => {
  const response = await fetch(`${API_BASE}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, category: "movies" }),
  });

  const result = await response.json();
  if (!response.ok || !result.success) return [];

  return (result.data || []).map((movie) => ({
    id: movie.id,
    title: movie.title,
    image: movie.poster,
    url: `https://www.themoviedb.org/movie/${movie.id}`,
  }));
};

const fetchFromBackend = async (category, query, token) => {
  const response = await fetch(`${API_BASE}/discover/${category}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query }),
  });

  const result = await response.json();
  if (!response.ok || !result.success) return [];
  return result.data || [];
};

const fetchRecommendations = async (category, query, token) => {
  try {
    const items =
      category === "recipes"
        ? await fetchRecipes(query)
        : category === "movies"
          ? await fetchMovies(query, token)
          : await fetchFromBackend(category, query, token);

    return items.slice(0, MAX_RECS);
  } catch {
    return [];
  }
};

/* ---------- One search card with its picture and recommendations ---------- */
const SearchCard = ({ search, category, recs, onOpen, hidden }) => {
  const info = CATEGORY_INFO[category];
  const Icon = info ? info.icon : Search;

  // The picture of the search = the picture of its best match
  const cover = recs && recs.find((item) => item.image);

  return (
    <article className="rsc-card" aria-hidden={hidden || undefined}>
      <button
        type="button"
        className="rsc-cover"
        onClick={() => onOpen(search, category)}
        tabIndex={hidden ? -1 : 0}
        aria-label={`Open ${search.query}`}
      >
        {cover ? (
          <img
            src={cover.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="rsc-cover-icon">
            <Icon size={34} />
          </span>
        )}

        <span className="rsc-cover-shade" />

        <span className="rsc-cover-chip">
          <Icon size={12} />
          {info ? info.label : search.source || "Google"}
        </span>

        <span className="rsc-cover-text">
          <strong>{search.query}</strong>
          <small>
            {search.searchedAt
              ? new Date(search.searchedAt).toLocaleDateString()
              : ""}
          </small>
        </span>

        <ArrowUpRight size={16} className="rsc-cover-arrow" />
      </button>

      <p className="rsc-label">Recommended for "{search.query}"</p>

      <div className="rsc-recs">
        {!info || !info.recs ? (
          <p className="rsc-empty">
            {info
              ? `${info.label} recommendations are coming soon.`
              : "Recommendations are not available for this search yet."}
          </p>
        ) : recs === undefined ? (
          [0, 1, 2].map((n) => <div className="rsc-rec rsc-skeleton" key={n} />)
        ) : recs.length === 0 ? (
          <p className="rsc-empty">No recommendations found.</p>
        ) : (
          recs.map((item, index) => (
            <a
              className="rsc-rec"
              key={`${item.id}-${index}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={hidden ? -1 : 0}
            >
              <span className="rsc-rec-image">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Icon size={18} />
                )}
              </span>
              <span className="rsc-rec-title">{item.title}</span>
            </a>
          ))
        )}
      </div>
    </article>
  );
};

/* ---------- Main component (uses the dashboard's own search history) ---------- */
const RecentSearchCarousel = ({ searches = [], loading = false, error = "" }) => {
  const navigate = useNavigate();
  const [recsByKey, setRecsByKey] = useState({});

  // Newest first, no repeated queries
  const seen = new Set();
  const list = [...searches]
    .sort((a, b) => new Date(b.searchedAt || 0) - new Date(a.searchedAt || 0))
    .filter((item) => {
      const key = (item.query || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_SEARCHES)
    .map((item) => ({ ...item, _category: getCategory(item) }));

  const listKey = list.map((s) => `${s._category}:${s.query}`).join("|");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return undefined;

    let cancelled = false;

    list.forEach(async (search) => {
      const info = CATEGORY_INFO[search._category];
      if (!info || !info.recs) return;

      const recs = await fetchRecommendations(search._category, search.query, token);

      if (!cancelled) {
        setRecsByKey((previous) => ({
          ...previous,
          [`${search._category}:${search.query}`]: recs,
        }));
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey]);

  const openSearch = (search, category) => {
    const info = CATEGORY_INFO[category];

    if (info) {
      navigate(`${info.path}?query=${encodeURIComponent(search.query)}`);
    } else if (search.pageUrl) {
      window.open(search.pageUrl, "_blank", "noopener,noreferrer");
    }
  };

  const heading = (
    <div className="rsc-heading">
      <div>
        <h3>Recent Browser Searches</h3>
        <p>Your latest searches from Google Chrome, with recommendations.</p>
      </div>
      <Link to="/history">View All</Link>
    </div>
  );

  if (loading) {
    return (
      <section className="rsc-section" aria-busy="true">
        {heading}
        <div className="rsc-viewport">
          <div className="rsc-track rsc-static">
            {[0, 1, 2].map((n) => (
              <div className="rsc-card rsc-skeleton rsc-card-skeleton" key={n} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rsc-section">
        {heading}
        <p className="rsc-message">{error}</p>
      </section>
    );
  }

  if (list.length === 0) {
    return (
      <section className="rsc-section">
        {heading}
        <p className="rsc-message">No browser searches found yet.</p>
      </section>
    );
  }

  // Slide only when there are enough cards to fill the row
  const animate = list.length >= 3;

  const renderCards = (hidden) =>
    list.map((search) => (
      <SearchCard
        key={`${hidden ? "copy-" : ""}${search._category}:${search.query}`}
        search={search}
        category={search._category}
        recs={recsByKey[`${search._category}:${search.query}`]}
        onOpen={openSearch}
        hidden={hidden}
      />
    ));

  return (
    <section className="rsc-section">
      {heading}

      <div className="rsc-viewport">
        <div
          className={`rsc-track ${animate ? "rsc-animate" : "rsc-static"}`}
          style={animate ? { animationDuration: `${list.length * 9}s` } : undefined}
        >
          {renderCards(false)}
          {animate && renderCards(true)}
        </div>
      </div>
    </section>
  );
};

export default RecentSearchCarousel;