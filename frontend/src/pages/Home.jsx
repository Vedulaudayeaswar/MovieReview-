import { useState, useEffect, Suspense, lazy } from "react";
import { Link, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiTrendingUp,
  FiStar,
  FiFilm,
  FiUsers,
} from "react-icons/fi";
import { getMovies } from "../api";
import MovieCard from "../components/MovieCard";

const HeroScene = lazy(() => import("../components/HeroScene"));

export default function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, trendingRes] = await Promise.all([
          getMovies({ featured: "true", limit: 10 }),
          getMovies({ sort: "average_rating", order: "desc", limit: 8 }),
        ]);
        setFeatured(featuredRes.data.movies);
        setTrending(trendingRes.data.movies);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-canvas">
          <Suspense
            fallback={
              <div
                style={{
                  background: "var(--bg-primary)",
                  width: "100%",
                  height: "100%",
                }}
              />
            }
          >
            <HeroScene />
          </Suspense>
        </div>

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(10,10,15,0.85) 0%, rgba(10,10,15,0.4) 50%, rgba(10,10,15,0.85) 100%)",
            zIndex: 1,
          }}
        />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="hero-badge">
            <FiTrendingUp size={14} />
            Discover & Review Movies
          </div>
          <h1 className="hero-title">
            Your Universe of
            <br />
            <span>Cinema Awaits</span>
          </h1>
          <p className="hero-desc">
            Explore thousands of films, share your reviews, and build your
            ultimate watchlist. Join a community of cinephiles who live and
            breathe movies.
          </p>
          <div className="hero-actions">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate("/browse")}
            >
              Explore Movies <FiArrowRight />
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => navigate("/register")}
            >
              Join CineVerse
            </button>
          </div>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-num">16+</div>
              <div className="hero-stat-label">Curated Films</div>
            </div>
            <div>
              <div className="hero-stat-num">5★</div>
              <div className="hero-stat-label">Rating System</div>
            </div>
            <div>
              <div className="hero-stat-num">∞</div>
              <div className="hero-stat-label">Reviews</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Featured Movies */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">✨ Featured Movies</h2>
            <p className="section-subtitle">Hand-picked selections for you</p>
          </div>
          <Link to="/browse?featured=true" className="btn btn-ghost btn-sm">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="loading-container" style={{ minHeight: "300px" }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="featured-scroll">
            {featured.map((movie, i) => (
              <div className="featured-card" key={movie.id}>
                <MovieCard movie={movie} index={i} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trending / Top Rated */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div>
            <h2 className="section-title">🔥 Top Rated</h2>
            <p className="section-subtitle">Highest rated by our community</p>
          </div>
          <Link
            to="/browse?sort=average_rating&order=desc"
            className="btn btn-ghost btn-sm"
          >
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="loading-container" style={{ minHeight: "300px" }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="movie-grid">
            {trending.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="section">
        <motion.div
          className="glass-card"
          style={{ padding: "4rem 3rem", textAlign: "center" }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "2.2rem",
              fontWeight: 700,
              marginBottom: "1rem",
              letterSpacing: "-0.5px",
            }}
          >
            Ready to Share Your Voice?
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "1.1rem",
              marginBottom: "2rem",
              maxWidth: "500px",
              margin: "0 auto 2rem",
            }}
          >
            Join thousands of movie enthusiasts. Write reviews, build your
            watchlist, and discover your next favorite film.
          </p>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free <FiArrowRight />
            </Link>
            <Link to="/browse" className="btn btn-secondary btn-lg">
              <FiFilm /> Browse Movies
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
