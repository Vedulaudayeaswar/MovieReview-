import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiStar,
  FiBookmark,
  FiCheck,
  FiCalendar,
  FiUser,
  FiPlay,
  FiMessageSquare,
} from "react-icons/fi";
import { getMovie, addToWatchlist, removeFromWatchlist } from "../api";
import { useAuth } from "../context/useAuth";
import {
  ReviewForm,
  ReviewCard,
  StarRating,
} from "../components/ReviewComponents";
import toast from "react-hot-toast";

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchMovie = async () => {
      setLoading(true);
      try {
        const res = await getMovie(id);
        setMovie(res.data);
        setReviews(res.data.reviews || []);
        setInWatchlist(res.data.inWatchlist || false);
      } catch {
        toast.error("Failed to load movie");
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  const handleWatchlist = async () => {
    if (!user) return toast.error("Sign in to manage watchlist");
    try {
      if (inWatchlist) {
        await removeFromWatchlist(user.id, movie.id);
        setInWatchlist(false);
        toast.success("Removed from watchlist");
      } else {
        await addToWatchlist(user.id, movie.id);
        setInWatchlist(true);
        toast.success("Added to watchlist!");
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update watchlist");
    }
  };

  const handleReviewAdded = (newReview) => {
    setReviews((prev) => [newReview, ...prev]);
    setMovie((prev) => ({
      ...prev,
      total_reviews: (prev.total_reviews || 0) + 1,
      average_rating:
        [...reviews, newReview].reduce((a, r) => a + r.rating, 0) /
        (reviews.length + 1),
    }));
  };

  const handleReviewDeleted = (reviewId) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: "100vh" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="empty-state" style={{ paddingTop: "120px" }}>
        <h3>Movie not found</h3>
        <Link
          to="/browse"
          className="btn btn-primary"
          style={{ marginTop: "1rem" }}
        >
          Browse Movies
        </Link>
      </div>
    );
  }

  const genres = movie.genre ? movie.genre.split(",").map((g) => g.trim()) : [];
  const cast = movie.cast_members
    ? movie.cast_members.split(",").map((c) => c.trim())
    : [];
  const hasUserReviewed = user && reviews.some((r) => r.user_id === user.id);

  return (
    <div className="movie-detail">
      {/* Backdrop */}
      <div className="movie-backdrop">
        <img
          src={
            movie.backdrop_url ||
            movie.poster_url ||
            `https://via.placeholder.com/1920x800/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`
          }
          alt={movie.title}
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/1920x800/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`;
          }}
        />
      </div>

      {/* Content */}
      <div className="movie-detail-content">
        <motion.div
          className="movie-detail-top"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Poster */}
          <div className="movie-poster-wrapper">
            <img
              src={
                movie.poster_url ||
                `https://via.placeholder.com/400x600/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`
              }
              alt={movie.title}
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/400x600/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`;
              }}
            />
          </div>

          {/* Info */}
          <div className="movie-detail-info">
            <div className="movie-detail-genres">
              {genres.map((g) => (
                <Link
                  key={g}
                  to={`/browse?genre=${encodeURIComponent(g)}`}
                  className="movie-card-genre"
                  style={{ fontSize: "0.8rem", padding: "0.25rem 0.75rem" }}
                >
                  {g}
                </Link>
              ))}
            </div>

            <h1 className="movie-detail-title">{movie.title}</h1>

            <div className="movie-detail-meta">
              <span
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <FiCalendar size={15} /> {movie.release_year}
              </span>
              <span
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <FiUser size={15} /> {movie.director}
              </span>
              <span
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <FiMessageSquare size={15} /> {movie.total_reviews || 0} reviews
              </span>
            </div>

            {/* Rating */}
            <div className="movie-rating-big">
              <StarRating
                rating={Math.round(movie.average_rating || 0)}
                size={24}
              />
              <span className="movie-rating-number">
                {movie.average_rating ? movie.average_rating.toFixed(1) : "N/A"}
              </span>
              <span className="movie-rating-count">
                ({movie.total_reviews || 0}{" "}
                {movie.total_reviews === 1 ? "review" : "reviews"})
              </span>
            </div>

            <p className="movie-synopsis">{movie.synopsis}</p>

            {/* Actions */}
            <div className="movie-detail-actions">
              {movie.trailer_url && (
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => setShowTrailer(!showTrailer)}
                >
                  <FiPlay /> {showTrailer ? "Hide Trailer" : "Watch Trailer"}
                </button>
              )}
              <button
                className={`btn btn-secondary btn-lg watchlist-btn ${inWatchlist ? "in-watchlist" : ""}`}
                onClick={handleWatchlist}
              >
                {inWatchlist ? (
                  <>
                    <FiCheck /> In Watchlist
                  </>
                ) : (
                  <>
                    <FiBookmark /> Add to Watchlist
                  </>
                )}
              </button>
            </div>

            {/* Cast */}
            {cast.length > 0 && (
              <div className="movie-cast">
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.1rem",
                    marginBottom: "1rem",
                    fontWeight: 600,
                  }}
                >
                  Cast
                </h3>
                <div className="cast-list">
                  {cast.map((name, i) => (
                    <div className="cast-item" key={i}>
                      <div className="cast-avatar">{name[0]}</div>
                      <span className="cast-name">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Trailer */}
        <AnimatePresence>
          {showTrailer && movie.trailer_url && (
            <motion.div
              className="trailer-section"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="trailer-wrapper">
                <iframe
                  src={movie.trailer_url}
                  title={`${movie.title} Trailer`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reviews */}
        <div className="reviews-section">
          <h2 className="section-title" style={{ marginBottom: "1.5rem" }}>
            <FiMessageSquare
              style={{ verticalAlign: "middle", marginRight: "0.5rem" }}
            />
            Reviews ({reviews.length})
          </h2>

          {user && !hasUserReviewed && (
            <ReviewForm movieId={movie.id} onReviewAdded={handleReviewAdded} />
          )}

          {!user && (
            <div
              className="review-form"
              style={{ textAlign: "center", padding: "2rem" }}
            >
              <p
                style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}
              >
                Sign in to write a review
              </p>
              <Link to="/login" className="btn btn-primary">
                Sign In
              </Link>
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <FiMessageSquare size={40} />
              <h3>No reviews yet</h3>
              <p>Be the first to share your thoughts!</p>
            </div>
          ) : (
            <AnimatePresence>
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onDelete={handleReviewDeleted}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
