import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Clapperboard,
  Sparkles,
  Heart,
  RotateCcw,
} from "lucide-react";

import AppSidebar from "../Components/AppSidebar";
import "./Movies.css";
import "./MoviesBanner.css";
import moviesBanner from "../assets/movies-banner.jpg";

const WATCHLIST_KEY = "movieWatchlist";

// Placeholder cards shown while movies are loading
const SkeletonGrid = ({ count = 8 }) => (
  <div className="movie-grid" aria-hidden="true">
    {Array.from({ length: count }).map((_, index) => (
      <div className="movie-card skeleton-card" key={index} style={{ "--i": index }}>
        <div className="movie-poster skeleton" />
        <div className="movie-info">
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      </div>
    ))}
  </div>
);

const Movies = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Browser search history states
  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Recommendation states
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState("");

  // Watchlist (saved on this device)
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || "[]");
      // Keep only saved movie objects (older versions stored just ids)
      return Array.isArray(stored)
        ? stored.filter((item) => item && typeof item === "object")
        : [];
    } catch {
      return [];
    }
  });

  const resultsRef = useRef(null);
  const recommendationsRef = useRef(null);

  const genres = ["All", "Action", "Adventure", "Sci-Fi", "Drama", "Comedy"];

  // TMDB genre ID mapping
  const genreMap = {
    28: "Action",
    12: "Adventure",
    878: "Sci-Fi",
    18: "Drama",
    35: "Comedy",
  };

  // Add / remove a movie from the watchlist (the full movie is saved
  // so the Watchlist page can show it)
  const toggleWatchlist = (movie) => {
    setWatchlist((previous) => {
      const alreadySaved = previous.some((item) => item.id === movie.id);

      const updated = alreadySaved
        ? previous.filter((item) => item.id !== movie.id)
        : [
            ...previous,
            {
              id: movie.id,
              title: movie.title,
              poster: movie.poster,
              year: movie.year,
              genre: movie.genre,
              rating: movie.rating,
            },
          ];

      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Fetch movie-related browser searches from backend
  useEffect(() => {
    const fetchMovieSearches = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setHistoryLoading(true);

        const response = await fetch(
          "http://localhost:5000/api/search/history?category=movies",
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
        console.error("Browser search history error:", error);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchMovieSearches();
  }, [navigate]);

  // Search movies from backend
  const handleSearch = async (e, initialQuery) => {
    if (e) e.preventDefault();

    const query = (initialQuery ?? searchQuery).trim();

    if (!query) {
      setError("Please enter a movie name.");
      setMovies([]);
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
      setMovies([]);
      setRecommendations([]);
      setRecommendationError("");

      const response = await fetch("http://localhost:5000/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          category: "movies",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to search movies.");
        return;
      }

      const formattedMovies = result.data.map((movie) => ({
        ...movie,
        year: movie.releaseDate ? movie.releaseDate.substring(0, 4) : "N/A",
        genre:
          (movie.genreIds || []).map((id) => genreMap[id]).filter(Boolean)[0] ||
          "Other",
      }));

      setMovies(formattedMovies);
    } catch (error) {
      console.error("Movie search error:", error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Automatically search when arriving from Google
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");

    if (query && query.trim()) {
      setSearchQuery(query);
      handleSearch(null, query);
    }
  }, []);

  // Search again from a browser history item
  const handleSearchAgain = (query) => {
    setSearchQuery(query);
    handleSearch(null, query);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Get related movie recommendations
  const handleGetRecommendations = async (movieId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setRecommendationLoading(true);
      setRecommendationError("");
      setRecommendations([]);

      // Bring the recommendations section into view while it loads
      recommendationsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      const response = await fetch(
        `http://localhost:5000/api/search/recommendations/${movieId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch recommendations");
      }

      const formattedRecommendations = result.data.map((movie) => ({
        ...movie,
        year: movie.releaseDate ? movie.releaseDate.substring(0, 4) : "N/A",
        genre:
          (movie.genreIds || []).map((id) => genreMap[id]).filter(Boolean)[0] ||
          "Other",
      }));

      setRecommendations(formattedRecommendations);
    } catch (error) {
      console.error("Recommendation error:", error);
      setRecommendationError(error.message);
    } finally {
      setRecommendationLoading(false);
    }
  };

  // Genre filtering
  const filteredMovies = movies.filter((movie) => {
    return activeGenre === "All" || movie.genre === activeGenre;
  });

  // One movie card (used for results and recommendations)
  const renderMovieCard = (movie, index, showSimilarButton) => {
    const saved = watchlist.some((item) => item.id === movie.id);

    return (
      <div
        className="movie-card"
        key={movie.id}
        style={{ "--i": Math.min(index, 11) }}
      >
        <div className="movie-poster">
          {movie.poster ? (
            <img src={movie.poster} alt={movie.title} />
          ) : (
            <Clapperboard size={35} />
          )}

          <button
            type="button"
            className={`watchlist-btn ${saved ? "saved" : ""}`}
            onClick={() => toggleWatchlist(movie)}
            aria-pressed={saved}
            aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
          >
            <Heart size={17} />
          </button>
        </div>

        <div className="movie-info">
          <h4>{movie.title}</h4>

          <p>
            {movie.year} · {movie.genre}
          </p>

          <span>⭐ {movie.rating?.toFixed(1) ?? "N/A"}</span>

          {showSimilarButton && (
            <button
              type="button"
              className="recommend-btn"
              onClick={() => handleGetRecommendations(movie.id)}
              disabled={recommendationLoading}
            >
              <Sparkles size={15} />
              Find Similar Movies
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="movies-layout">
      {/* Shared sidebar (same on every page) */}
      <AppSidebar />

      {/* Main Content */}
      <main className="movies-main">
        {/* Animated banner with title and search */}
        <section className="movies-hero">
          <img className="movies-hero-bg" src={moviesBanner} alt="" />

          <header className="movies-page-header">
            <div>
              <h2>
                <ArrowLeft onClick={() => navigate("/dashboard")} size={20} />
                Movies
              </h2>

              <p>Discover your next favorite movie</p>
            </div>

            <button
              type="button"
              className="watchlist-pill"
              onClick={() => navigate("/watchlist")}
              title="Open your watchlist"
            >
              <Heart size={14} />
              <span key={watchlist.length}>{watchlist.length}</span> saved
            </button>
          </header>

          {/* Search */}
          <form className="movies-search" onSubmit={handleSearch}>
            <Search size={19} />

            <input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button type="submit" disabled={loading} aria-label="Search">
              <Search size={19} />
            </button>
          </form>
        </section>

        {/* Browser Search History */}
        <section className="browser-searches">
          <h3>Your Browser Searches</h3>
          <p>Movie searches captured from Google Chrome.</p>

          {historyLoading ? (
            <p>Loading browser searches...</p>
          ) : browserSearches.length === 0 ? (
            <p>No movie searches found yet.</p>
          ) : (
            <div>
              {browserSearches.map((search, index) => (
                <div key={search._id} style={{ "--i": Math.min(index, 8) }}>
                  <div className="history-text">
                    <h4>{search.query}</h4>

                    <p>
                      {search.source || "Google"}
                      {" · "}
                      {search.searchedAt
                        ? new Date(search.searchedAt).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="history-actions">
                    <button
                      type="button"
                      className="history-search-btn"
                      onClick={() => handleSearchAgain(search.query)}
                      disabled={loading}
                    >
                      <RotateCcw size={13} />
                      Search again
                    </button>

                    {search.pageUrl && (
                      <a
                        href={search.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Google Search
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Genre Filters */}
        <div className="movies-genres">
          {genres.map((genre, index) => (
            <button
              key={genre}
              className={activeGenre === genre ? "selected" : ""}
              onClick={() => setActiveGenre(genre)}
              type="button"
              style={{ "--i": index }}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Search Results */}
        <section className="movies-results" ref={resultsRef}>
          <h3>
            <Sparkles size={19} />
            Search Results ({filteredMovies.length})
          </h3>

          <p>Explore movies selected for you.</p>

          {loading ? (
            <SkeletonGrid count={8} />
          ) : error ? (
            <div className="no-movies error-state">
              <h3>{error}</h3>
            </div>
          ) : filteredMovies.length > 0 ? (
            // key restarts the card entrance when the genre changes
            <div className="movie-grid" key={activeGenre}>
              {filteredMovies.map((movie, index) =>
                renderMovieCard(movie, index, true),
              )}
            </div>
          ) : (
            <div className="no-movies">
              <Clapperboard size={35} />

              <h3>
                {movies.length === 0 ? "Search for a movie" : "No movies found"}
              </h3>

              <p>
                {movies.length === 0
                  ? "Enter a movie name to discover recommendations."
                  : "Try selecting another genre to explore movies."}
              </p>
            </div>
          )}
        </section>

        {/* Movie Recommendations */}
        <section className="recommendations-section" ref={recommendationsRef}>
          <h3>
            <Sparkles size={19} />
            Recommended Movies
          </h3>

          {recommendationLoading && <SkeletonGrid count={4} />}

          {recommendationError && (
            <div className="no-movies error-state">
              <p>{recommendationError}</p>
            </div>
          )}

          {!recommendationLoading &&
            !recommendationError &&
            recommendations.length > 0 && (
              <div className="movie-grid">
                {recommendations.map((movie, index) =>
                  renderMovieCard(movie, index, false),
                )}
              </div>
            )}

          {!recommendationLoading &&
            !recommendationError &&
            recommendations.length === 0 && (
              <p>
                Select a movie and click Find Similar Movies to see
                recommendations.
              </p>
            )}
        </section>
      </main>
    </div>
  );
};

export default Movies;