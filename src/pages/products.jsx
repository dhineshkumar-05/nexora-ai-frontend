import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Sparkles,
  ExternalLink,
  ShoppingCart,
  ArrowUpRight,
  Check,
  RefreshCw,
  SearchX,
  ImageOff,
  Star,
} from "lucide-react";

import AppSidebar from "../Components/AppSidebar";
import "./Products.css";
import CategoryBanner from "../Components/CategoryBanner";
import productsBanner from "../assets/products-banner.jpg";

const API_BASE = "http://localhost:5000/api";

const platforms = [
  {
    id: "flipkart",
    name: "Flipkart",
    description: "Explore electronics, fashion and more.",
    color: "#2874f0",
    icon: "F",
  },
  {
    id: "amazon",
    name: "Amazon",
    description: "Discover products across categories.",
    color: "#ff9900",
    icon: "a",
  },
  {
    id: "meesho",
    name: "Meesho",
    description: "Explore affordable shopping options.",
    color: "#e53979",
    icon: "M",
  },
  {
    id: "myntra",
    name: "Myntra",
    description: "Discover fashion and lifestyle products.",
    color: "#ff3f6c",
    icon: "M",
  },
];

// Words typed in the search placeholder
const SEARCH_WORDS = [
  "wireless earbuds",
  "running shoes",
  "a smartwatch",
  "backpacks",
  "mechanical keyboards",
];

// Quick suggestion chips under the search bar
const SUGGESTIONS = [
  "Wireless earbuds",
  "Running shoes",
  "Smartwatch",
  "Backpack",
  "Mechanical keyboard",
];

/* ---------------------------------------------
   Single product card
--------------------------------------------- */
// Turns "₹1,299" or "Rs. 1,299.00" into the number 1299 (or null if there is none)
const parsePrice = (value) => {
  const match = String(value ?? "")
    .replace(/,/g, "")
    .match(/\d+(\.\d+)?/);
  const number = match ? Number(match[0]) : null;

  return number !== null && number > 0 ? number : null;
};

// Turns "4.2 out of 5 stars" or "4.2" into "4.2" (or null if there is none)
const getRating = (value) => {
  const match = String(value ?? "").match(/\d+(\.\d+)?/);
  const number = match ? Number(match[0]) : null;

  return number !== null && number > 0 && number <= 5
    ? number.toFixed(1)
    : null;
};

const ProductCard = ({ product }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const price = parsePrice(product.price);
  const mrp = parsePrice(product.mrp);
  const discount =
    price && mrp && mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
  const rating = getRating(product.rating);

  return (
    <a
      className="product-card"
      href={product.productUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {/* Every image sits in the same square box */}
      <div className="product-image">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <ImageOff size={30} />
        )}

        {product.isSponsored && (
          <span className="product-sponsored">Sponsored</span>
        )}
        <span className="product-source">{product.source}</span>
      </div>

      <div className="product-info">
        <h4>{product.title}</h4>

        {/* Price (always shown) */}
        <div className="product-price-row">
          {price ? (
            <>
              <strong className="product-price">{product.price}</strong>
              {discount > 0 && (
                <>
                  <s className="product-mrp">{product.mrp}</s>
                  <span className="product-discount">{discount}% off</span>
                </>
              )}
            </>
          ) : (
            <span className="product-price missing">Price not available</span>
          )}
        </div>

        {/* Rating (always shown) */}
        <div className={`product-rating-row ${rating ? "" : "missing"}`}>
          <Star size={14} />
          <span>{rating ? `${rating} / 5` : "No ratings yet"}</span>
        </div>
      </div>
    </a>
  );
};

const Products = () => {
  const navigate = useNavigate();

  // Start with the search word that came from Google (?query=...), if any
  const [searchQuery, setSearchQuery] = useState(
    () => new URLSearchParams(window.location.search).get("query")?.trim() ?? "",
  );
  const [selectedPlatform, setSelectedPlatform] = useState("flipkart");
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");

  // Scraped product results
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState([]);
  const [hideSponsored, setHideSponsored] = useState(false);
  const [searchAll, setSearchAll] = useState(false);

  // Browser search history states
  const [browserSearches, setBrowserSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Fetch product-related browser searches
  useEffect(() => {
    const fetchProductSearches = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setHistoryLoading(true);

        const response = await fetch(
          `${API_BASE}/search/history?category=products`,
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
      } catch (err) {
        console.error("Browser search history error:", err);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchProductSearches();
  }, [navigate]);

  // Scroll reveal: sections fade up the first time they enter the viewport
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

  const activePlatform = platforms.find((item) => item.id === selectedPlatform);

  // Search products through the backend scraper
  const handleSearch = async (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setError("Please enter a product name or keyword.");
      return;
    }

    if (!searchAll && !activePlatform) {
      setError("Please select a shopping platform.");
      return;
    }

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
      const response = await fetch(`${API_BASE}/products/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          platforms: searchAll
            ? platforms.map((p) => p.id)
            : [selectedPlatform],
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch products.");
      }

      setResults(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const visibleResults = hideSponsored
    ? results.filter((p) => !p.isSponsored)
    : results;

  return (
    <div className="products-layout">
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
              Products
            </h2>

            <p>Discover products across your favourite shopping platforms</p>
          </div>
        </header>

        {/* Search Section */}
        <section className="products-search-section reveal">
          <div className="products-search-heading">
            <h2>Find Your Perfect Product</h2>

            <p>
              Search for products and compare prices across multiple online
              platforms.
            </p>
          </div>

          <form className="products-search" onSubmit={handleSearch}>
            <div className="products-search-input">
              <Search size={19} />

              <input
                type="text"
                placeholder={
                  typed
                    ? `Search ${typed}`
                    : "Search products, brands or keywords..."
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
                  {searchAll
                    ? "Searching all..."
                    : `Searching ${activePlatform?.name}...`}
                </>
              ) : (
                <>
                  <Search size={18} />
                  {searchAll
                    ? "Search all platforms"
                    : `Search on ${activePlatform?.name}`}
                </>
              )}
            </button>
          </form>

          <div className="products-chips" aria-label="Quick suggestions">
            <span>Try:</span>

            {SUGGESTIONS.map((item, index) => (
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

          <label className="products-checkbox">
            <input
              type="checkbox"
              checked={searchAll}
              onChange={(e) => setSearchAll(e.target.checked)}
            />
            Search all platforms
          </label>

          {error && <p className="products-error">{error}</p>}
        </section>

        {/* Product Results */}
        {hasSearched && (
          <section className="products-results">
            <div className="products-results-header">
              <h3>
                {searching
                  ? "Searching products..."
                  : `${visibleResults.length} products found`}
              </h3>

              <label className="products-checkbox">
                <input
                  type="checkbox"
                  checked={hideSponsored}
                  onChange={(e) => setHideSponsored(e.target.checked)}
                />
                Hide sponsored
              </label>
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
            ) : visibleResults.length === 0 ? (
              <div className="browser-empty">
                <div className="browser-empty-icon">
                  <SearchX size={26} />
                </div>
                <p>No products found.</p>
                <span>Try a different keyword or another platform.</span>
              </div>
            ) : (
              <div className="product-grid">
                {visibleResults.map((product, index) => (
                  <ProductCard
                    key={`${product.source}-${product.productUrl}-${index}`}
                    product={product}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Browser Search History */}
        <section className="browser-searches reveal">
          <h3>Your Browser Searches</h3>

          <p>Product searches captured from Google Chrome.</p>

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
              <p>No product searches found yet.</p>
              <span>
                Search for a product on Google Chrome with the Nexora AI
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

                  <div className="browser-item-actions">
                    <button
                      type="button"
                      className="browser-item-search"
                      onClick={() => {
                        setSearchQuery(search.query);
                        setError("");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Use this search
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

        {/* Platform Selection */}
        <section className="products-platform-section reveal">
          <div className="products-section-heading">
            <div>
              <h3>
                <Sparkles size={19} />
                Choose Your Shopping Platform
              </h3>

              <p>Select a platform to search for matching products.</p>
            </div>
          </div>

          <div className="products-platform-grid">
            {platforms.map((platform, index) => (
              <button
                type="button"
                key={platform.id}
                className={`platform-card ${
                  selectedPlatform === platform.id ? "selected" : ""
                }`}
                onClick={() => setSelectedPlatform(platform.id)}
                style={{ "--platform-color": platform.color, "--i": index }}
                aria-pressed={selectedPlatform === platform.id}
              >
                <div className="platform-card-top">
                  <div className="platform-icon">{platform.icon}</div>

                  {selectedPlatform === platform.id && (
                    <span className="platform-selected">
                      <Check size={13} />
                      Selected
                    </span>
                  )}
                </div>

                <h3>{platform.name}</h3>

                <p>{platform.description}</p>

                <span className="platform-select-text">
                  {selectedPlatform === platform.id
                    ? "Ready to search"
                    : "Select platform"}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Information Section */}
        <section className="products-info-section reveal">
          <div className="products-info-icon">
            <ShoppingCart size={27} />
          </div>

          <div className="products-info-content">
            <h3>Explore Products Your Way</h3>

            <p>
              Enter a product name, choose a shopping platform and search.
              Nexora AI fetches matching products and shows them here, with
              sponsored listings clearly marked.
            </p>

            <span>
              <ExternalLink size={14} />
              Clicking a product opens it on the original shopping platform.
            </span>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Products;