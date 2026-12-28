import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppSidebar from "../Components/AppSidebar";
import {
  ArrowLeft,
  Clapperboard,
  Heart,
  Home,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  Trash2,
  Search,
} from "lucide-react";

// Reuses the sidebar, cards and grid styles from the Movies page
import "./Movies.css";
import "./Watchlist.css";

const WATCHLIST_KEY = "movieWatchlist";

const readWatchlist = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((item) => item && typeof item === "object")
      : [];
  } catch {
    return [];
  }
};

const Watchlist = () => {
  const navigate = useNavigate();

  const [watchlist, setWatchlist] = useState(readWatchlist);
  const [activeGenre, setActiveGenre] = useState("All");
  const [removingIds, setRemovingIds] = useState([]);
  const [clearing, setClearing] = useState(false);

  // Genre filters are built from the saved movies
  const genres = [
    "All",
    ...new Set(watchlist.map((movie) => movie.genre).filter(Boolean)),
  ];

  const visibleMovies = watchlist.filter(
    (movie) => activeGenre === "All" || movie.genre === activeGenre
  );

  const saveToDevice = (list) => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
  };

  // Remove one movie (slides out, then is removed)
  const handleRemove = (id) => {
    setRemovingIds((previous) => [...previous, id]);

    setTimeout(() => {
      setWatchlist((previous) => {
        const updated = previous.filter((movie) => movie.id !== id);
        saveToDevice(updated);

        // If the active genre no longer exists, go back to All
        if (
          activeGenre !== "All" &&
          !updated.some((movie) => movie.genre === activeGenre)
        ) {
          setActiveGenre("All");
        }

        return updated;
      });
      setRemovingIds((previous) => previous.filter((item) => item !== id));
    }, 350);
  };

  // Remove everything
  const handleClearAll = () => {
    const confirmed = window.confirm(
      "Remove all movies from your watchlist?"
    );

    if (!confirmed) return;

    setClearing(true);

    setTimeout(() => {
      setWatchlist([]);
      saveToDevice([]);
      setActiveGenre("All");
      setClearing(false);
    }, 400);
  };

  return (
    <div className="movies-layout">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main Content */}
      <main className="movies-main">
        <header className="movies-page-header">
          <div>
            <h2>
              <ArrowLeft onClick={() => navigate("/movies")} size={20} />
              My Watchlist
            </h2>

            <p>Movies you saved to watch later</p>
          </div>

          <div className="watchlist-header-actions">
            <span className="watchlist-pill static">
              <Heart size={14} />
              <span key={watchlist.length}>{watchlist.length}</span> saved
            </span>

            {watchlist.length > 0 && (
              <button
                type="button"
                className="watchlist-clear-btn"
                onClick={handleClearAll}
                disabled={clearing}
              >
                <Trash2 size={15} />
                Clear all
              </button>
            )}
          </div>
        </header>

        {watchlist.length === 0 ? (
          <div className="no-movies">
            <Heart size={35} />

            <h3>Your watchlist is empty</h3>

            <p>Tap the heart on any movie to save it here.</p>

            <button
              type="button"
              className="watchlist-browse-btn"
              onClick={() => navigate("/movies")}
            >
              <Search size={16} />
              Browse Movies
            </button>
          </div>
        ) : (
          <>
            {/* Genre Filters */}
            {genres.length > 2 && (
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
            )}

            {/* Saved movies (key replays the entrance when the genre changes) */}
            <div className="movie-grid" key={activeGenre}>
              {visibleMovies.map((movie, index) => (
                <div
                  className={`movie-card ${
                    clearing || removingIds.includes(movie.id) ? "removing" : ""
                  }`}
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
                      className="watchlist-btn saved"
                      onClick={() => handleRemove(movie.id)}
                      aria-label="Remove from watchlist"
                      title="Remove from watchlist"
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
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <p className="watchlist-note">
          Your watchlist is saved on this device.
        </p>
      </main>
    </div>
  );
};

export default Watchlist;