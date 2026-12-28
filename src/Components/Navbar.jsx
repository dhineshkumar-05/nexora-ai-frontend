import React, { useState, useRef, useLayoutEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Menu,
  X,
  Search,
  Sparkles,
  BrainCircuit,
  Globe,
  Film,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  Music,
  BookOpen,
  ChefHat,
  ArrowRight,
  CheckCircle2,
  Code,
  User,
  Mail,
  MessageCircle,
  Zap,
  Target,
  Compass,
} from "lucide-react";

import logo from "../assets/Nexora-ai-logo.png";
import robot2 from "../assets/robot2.png";
import movie from "../assets/video.png";
import job from "../assets/job.png";
import courses from "../assets/courses.png";
import products from "../assets/products.png";

import { isLoggedIn, getHomePath } from "../utils/authUtils";
import ExtensionNotice from "../Components/ExtensionNotice";

/* =========================================
   SCROLL ANIMATIONS (reveals, progress bar,
   navbar state, hero mouse parallax)
========================================= */
const REVEALS = [
  // [selector, direction, stagger step (ms), items per row]
  [".section-heading", "up", 0, 1],
  [".about-visual", "left", 0, 1],
  [".about-text > *", "right", 90, 8],
  [".about-points div", "right", 110, 3],
  [".feature-card", "up", 110, 4],
  [".category-card", "up", 90, 4],
  [".step-card", "up", 160, 3],
  [".landing-cta > *:not(.cta-glow)", "up", 100, 6],
  [".footer-main > *", "up", 120, 3],
];

const useScrollAnimations = (rootRef) => {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // 1. Tag elements for reveal
    const targets = [];
    REVEALS.forEach(([selector, dir, step, perRow]) => {
      root.querySelectorAll(selector).forEach((el, i) => {
        el.classList.add("reveal", `reveal-${dir}`);
        el.style.setProperty("--reveal-delay", `${(i % perRow) * step}ms`);
        targets.push(el);
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((el) => io.observe(el));

    // 2. Scroll progress + navbar state
    const nav = root.querySelector(".landing-navbar");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        document.documentElement.style.setProperty(
          "--scroll-progress",
          p.toFixed(4)
        );
        nav?.classList.toggle("scrolled", window.scrollY > 24);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 3. Hero mouse parallax (desktop only)
    const hero = root.querySelector(".hero-visual");
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty("--mx", x.toFixed(3));
      hero.style.setProperty("--my", y.toFixed(3));
    };
    const onLeave = () => {
      hero.style.setProperty("--mx", 0);
      hero.style.setProperty("--my", 0);
    };
    if (hero && canHover) {
      hero.addEventListener("mousemove", onMove);
      hero.addEventListener("mouseleave", onLeave);
    }

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (hero && canHover) {
        hero.removeEventListener("mousemove", onMove);
        hero.removeEventListener("mouseleave", onLeave);
      }
    };
  }, [rootRef]);
};

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const pageRef = useRef(null);
  useScrollAnimations(pageRef);

  const loggedIn = isLoggedIn();
  const homePath = getHomePath(); // "/admin" for admins, "/dashboard" for users

  const closeMenu = () => setMenuOpen(false);

  const goTo = (path) => {
    navigate(path);
    closeMenu();
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    closeMenu();
  };

  const categories = [
    {
      name: "Movies",
      description: "Discover movies you'll love.",
      icon: Film,
      image: movie,
    },
    {
      name: "Jobs",
      description: "Explore career opportunities.",
      icon: BriefcaseBusiness,
      image: job,
    },
    {
      name: "Courses",
      description: "Find courses to grow your skills.",
      icon: GraduationCap,
      image: courses,
    },
    {
      name: "Products",
      description: "Discover products across platforms.",
      icon: ShoppingBag,
      image: products,
    },
    {
      name: "Music",
      description: "Explore music and new sounds.",
      icon: Music,
    },
    {
      name: "Recipes",
      description: "Find recipes and food inspiration.",
      icon: ChefHat,
    },
    {
      name: "Books",
      description: "Discover your next great read.",
      icon: BookOpen,
    },
  ];

  const features = [
    {
      icon: Search,
      title: "Smart Search",
      description:
        "Search across different discovery categories from one convenient platform.",
    },
    {
      icon: BrainCircuit,
      title: "AI Recommendations",
      description:
        "Discover relevant suggestions based on your interests and searches.",
    },
    {
      icon: Globe,
      title: "Chrome Extension",
      description:
        "Connect your browsing experience with Nexora AI's discovery features.",
    },
    {
      icon: Target,
      title: "Personalized Discovery",
      description:
        "Explore content that better matches what you are looking for.",
    },
  ];

  return (
    <div className="landing-page" ref={pageRef}>
      <ExtensionNotice>
        <div className="scroll-progress" />
      </ExtensionNotice>
      {/* NAVBAR */}
      <nav className="landing-navbar">
        <div className="landing-navbar-inner">
          <Link
            to={loggedIn ? "/home" : "/"}
            className="landing-brand"
            onClick={closeMenu}
          >
            <img
              src={logo}
              alt="Nexora AI Logo"
              style={{ height: "60px", width: "60px", marginLeft: "20px" }}
            />
            <span>
              Nexora <span className="brand-highlight">AI</span>
            </span>
          </Link>

          <div className={`landing-nav-links ${menuOpen ? "active" : ""}`}>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("home");
              }}
            >
              Home
            </a>

            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("about");
              }}
            >
              About
            </a>

            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
            >
              Features
            </a>

            <a
              href="#categories"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("categories");
              }}
            >
              Categories
            </a>

            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("how-it-works");
              }}
            >
              How It Works
            </a>

            <div className="landing-mobile-actions">
              {loggedIn ? (
                <button
                  className="landing-signup-btn"
                  onClick={() => goTo(homePath)}
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <button
                    className="landing-login-btn"
                    onClick={() => goTo("/login")}
                  >
                    Login
                  </button>

                  <button
                    className="landing-signup-btn"
                    onClick={() => goTo("/signup")}
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="landing-desktop-actions">
            {loggedIn ? (
              <button
                className="landing-signup-btn"
                onClick={() => navigate(homePath)}
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  className="landing-login-btn"
                  onClick={() => navigate("/login")}
                >
                  Login
                </button>

                <button
                  className="landing-signup-btn"
                  onClick={() => navigate("/signup")}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          <button
            className="landing-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* HOME / HERO */}
      <section id="home" className="hero landing-section">
        <div className="hero-text">
          <span className="hero-badge">
            <Sparkles size={15} />
            Your Intelligent Discovery Platform
          </span>

          <h1>
            Discover <br />
            More with <br />
            <span className="gradient-text">Nexora AI</span>
          </h1>

          <h3>Your All-in-One AI Platform for Discovery</h3>

          <p className="categories">
            Movies • Jobs • Courses • Products • Music • Recipes • Books
          </p>

          <p className="hero-description">
            One platform, endless possibilities. Discover movies, find
            opportunities, explore courses, shop smarter, and discover content
            that matches your interests with Nexora AI.
          </p>

          <div className="hero-actions">
            <Link
              to={loggedIn ? homePath : "/signup"}
              className="btn-gradient"
            >
              {loggedIn ? "Go to Dashboard" : "Start Exploring"}
              <ArrowRight size={18} />
            </Link>

            <button
              className="hero-secondary-btn"
              onClick={() => scrollToSection("about")}
            >
              Discover More
            </button>
          </div>

          <div className="hero-trust">
            <span>
              <CheckCircle2 size={16} />
              One discovery platform
            </span>

            <span>
              <CheckCircle2 size={16} />
              AI-powered experience
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow"></div>
          <div className="orbit orbit-1"></div>
          <div className="orbit orbit-2"></div>

          <img className="robot" src={robot2} alt="Nexora AI Robot" />

          <div className="cat cat-movies">
            <span className="cat-icon">
              <img src={movie} alt="Movies" />
            </span>
            <span className="cat-label">Movies</span>
          </div>

          <div className="cat cat-jobs">
            <span className="cat-icon">
              <img src={job} alt="Jobs" />
            </span>
            <span className="cat-label">Jobs</span>
          </div>

          <div className="cat cat-courses">
            <span className="cat-icon">
              <img src={courses} alt="Courses" />
            </span>
            <span className="cat-label">Courses</span>
          </div>

          <div className="cat cat-products">
            <span className="cat-icon">
              <img src={products} alt="Products" />
            </span>
            <span className="cat-label">Products</span>
          </div>

          <div className="cat cat-music">
            <span className="cat-icon">
              <Music />
            </span>
            <span className="cat-label">Music</span>
          </div>

          <div className="cat cat-recipes">
            <span className="cat-icon">
              <ChefHat />
            </span>
            <span className="cat-label">Recipes</span>
          </div>

          <div className="cat cat-books">
            <span className="cat-icon">
              <BookOpen />
            </span>
            <span className="cat-label">Books</span>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="landing-section about-section">
        <div className="section-heading">
          <span className="section-tag">
            <Sparkles size={15} />
            ABOUT NEXORA AI
          </span>

          <h2>
            Discover Everything in{" "}
            <span className="gradient-text">One Place</span>
          </h2>

          <p>
            Nexora AI brings different discovery experiences together so you can
            spend less time searching and more time exploring.
          </p>
        </div>

        <div className="about-content">
          <div className="about-visual">
            <div className="about-icon-main">
              <img
                src={logo}
                alt="Nexora AI Logo"
                style={{ width: "200px", height: "200px" }}
              />
            </div>

            <div className="about-floating-icon about-float-one">
              <Search size={25} />
            </div>

            <div className="about-floating-icon about-float-two">
              <Sparkles size={25} />
            </div>

            <div className="about-floating-icon about-float-three">
              <Compass size={25} />
            </div>
          </div>

          <div className="about-text">
            <h3>One Smart Platform. Multiple Possibilities.</h3>

            <p>
              Nexora AI is an intelligent discovery platform designed to
              simplify the way people explore digital content and opportunities.
            </p>

            <p>
              From finding movies and career opportunities to discovering
              learning resources, products, music, recipes, and books, Nexora AI
              brings your interests together in one place.
            </p>

            <div className="about-points">
              <div>
                <CheckCircle2 />
                Explore multiple categories
              </div>

              <div>
                <CheckCircle2 />
                Discover relevant suggestions
              </div>

              <div>
                <CheckCircle2 />
                Connect your browsing experience
              </div>
            </div>

            <Link
              to={loggedIn ? homePath : "/signup"}
              className="btn-gradient"
            >
              Explore Nexora AI
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="landing-section features-section">
        <div className="section-heading">
          <span className="section-tag">
            <Zap size={15} />
            POWERFUL FEATURES
          </span>

          <h2>
            Everything You Need to{" "}
            <span className="gradient-text">Discover</span>
          </h2>

          <p>
            Powerful discovery tools designed to make your digital experience
            smarter and simpler.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div className="feature-card" key={feature.title}>
                <div className="feature-icon">
                  <Icon size={29} />
                </div>

                <span className="feature-number">0{index + 1}</span>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="landing-section categories-section">
        <div className="section-heading">
          <span className="section-tag">
            <Compass size={15} />
            EXPLORE CATEGORIES
          </span>

          <h2>
            Explore What <span className="gradient-text">Interests You</span>
          </h2>

          <p>
            Discover content and opportunities across seven categories with
            Nexora AI.
          </p>
        </div>

        <div className="categories-grid">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div className="category-card" key={category.name}>
                <div className="category-card-icon">
                  {category.image ? (
                    <img src={category.image} alt={category.name} />
                  ) : (
                    <Icon size={36} />
                  )}
                </div>

                <h3>{category.name}</h3>

                <p>{category.description}</p>

                <span className="category-arrow">
                  <ArrowRight size={18} />
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="landing-section how-section">
        <div className="section-heading">
          <span className="section-tag">
            <Zap size={15} />
            HOW IT WORKS
          </span>

          <h2>
            Discover in{" "}
            <span className="gradient-text">Three Simple Steps</span>
          </h2>

          <p>Getting started with Nexora AI is simple.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>

            <div className="step-icon">
              <Search size={32} />
            </div>

            <h3>Search</h3>

            <p>Choose a category and search for what you want to discover.</p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>

            <div className="step-icon">
              <BrainCircuit size={32} />
            </div>

            <h3>Discover</h3>

            <p>Explore relevant results and recommendations in one place.</p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>

            <div className="step-icon">
              <Compass size={32} />
            </div>

            <h3>Explore</h3>

            <p>Find what interests you and continue your discovery journey.</p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="landing-cta">
        <div className="cta-glow"></div>

        <span className="section-tag">
          <Sparkles size={15} />
          START YOUR JOURNEY
        </span>

        <h2>
          Ready to Discover{" "}
          <span className="gradient-text">Something New?</span>
        </h2>

        <p>
          Explore your interests and experience a smarter way to discover with
          Nexora AI.
        </p>

        <Link to={loggedIn ? homePath : "/signup"} className="btn-gradient">
          {loggedIn ? "Go to Dashboard" : "Get Started Now"}
          <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to={loggedIn ? "/home" : "/"} className="landing-brand">
              <img src={logo} alt="Nexora AI Logo" />

              <span>
                Nexora <span className="brand-highlight">AI</span>
              </span>
            </Link>

            <p>
              Discover more, explore smarter. Nexora AI brings movies, jobs,
              courses, products, music, recipes, and books together in one
              intelligent discovery platform.
            </p>

            <div className="footer-socials">
              <a
                href="https://github.com/dhineshkumar-05"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Code />
              </a>

              <a
                href="https://www.linkedin.com/in/dhinesh-kumar-p-9221772a2"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <User />
              </a>

              <a href="mailto:dhineshkumar09092005@gmail.com" aria-label="Email">
                <Mail />
              </a>

              <a
                href="https://wa.me/916380899450"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                <MessageCircle />
              </a>
            </div>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>

            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("home");
              }}
            >
              Home
            </a>

            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("about");
              }}
            >
              About
            </a>

            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
            >
              Features
            </a>

            <a
              href="#categories"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("categories");
              }}
            >
              Categories
            </a>
          </div>

          <div className="footer-links">
            <h3>Get Started</h3>

            {loggedIn ? (
              <a
                href={homePath}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(homePath);
                }}
              >
                Dashboard
              </a>
            ) : (
              <>
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo("/login");
                  }}
                >
                  Login
                </a>

                <a
                  href="/signup"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo("/signup");
                  }}
                >
                  Sign Up
                </a>
              </>
            )}

            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("how-it-works");
              }}
            >
              How It Works
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Nexora AI. All rights reserved.</p>

          <span>Designed to make discovery smarter.</span>
        </div>
      </footer>
    </div>
  );
};

export default Navbar;