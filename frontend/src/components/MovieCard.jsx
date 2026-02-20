import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FiStar } from "react-icons/fi";

export default function MovieCard({ movie, index = 0 }) {
  const primaryGenre = movie.genre ? movie.genre.split(",")[0] : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/movie/${movie.id}`}>
        <div className="movie-card">
          <div className="movie-card-image">
            <img
              src={
                movie.poster_url ||
                `https://via.placeholder.com/400x600/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`
              }
              alt={movie.title}
              loading="lazy"
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/400x600/1a1a2e/6c5ce7?text=${encodeURIComponent(movie.title)}`;
              }}
            />
            {movie.average_rating > 0 && (
              <div className="movie-card-rating">
                <FiStar
                  style={{ fill: "#ffd700", color: "#ffd700" }}
                  size={12}
                />
                {movie.average_rating.toFixed(1)}
              </div>
            )}
            <div className="movie-card-overlay">
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                }}
              >
                {movie.synopsis?.slice(0, 120)}...
              </p>
            </div>
          </div>
          <div className="movie-card-info">
            <div className="movie-card-title">{movie.title}</div>
            <div className="movie-card-meta">
              <span>{movie.release_year}</span>
              {primaryGenre && (
                <>
                  <span>·</span>
                  <span className="movie-card-genre">{primaryGenre}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
