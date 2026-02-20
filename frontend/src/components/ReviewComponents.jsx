import { useState } from "react";
import { FiStar, FiHeart, FiTrash2, FiEdit2 } from "react-icons/fi";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import { createReview, deleteReview, toggleLike } from "../api";
import toast from "react-hot-toast";

function StarRating({ rating, size = 16, interactive = false, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div
      className={interactive ? "star-input" : "review-stars"}
      style={{ display: "flex", gap: interactive ? "0.4rem" : "0.15rem" }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={size}
          className={(hover || rating) >= star ? "filled" : ""}
          style={{
            fill: (hover || rating) >= star ? "#ffd700" : "transparent",
            color: (hover || rating) >= star ? "#ffd700" : "#555577",
            cursor: interactive ? "pointer" : "default",
            transition: "color 0.15s, fill 0.15s, transform 0.15s",
            transform:
              interactive && hover === star ? "scale(1.2)" : "scale(1)",
          }}
          onMouseEnter={() => interactive && setHover(star)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate && onRate(star)}
        />
      ))}
    </div>
  );
}

export function ReviewForm({ movieId, onReviewAdded }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Please select a rating");
    if (text.trim().length < 10)
      return toast.error("Review must be at least 10 characters");

    setLoading(true);
    try {
      const res = await createReview(movieId, {
        rating,
        review_text: text.trim(),
      });
      toast.success("Review submitted!");
      setRating(0);
      setText("");
      onReviewAdded?.(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      className="review-form"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3 className="review-form-title">Write a Review</h3>
      <StarRating rating={rating} size={28} interactive onRate={setRating} />
      <textarea
        className="review-textarea"
        placeholder="Share your thoughts about this movie..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          {text.length}/2000
        </span>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </motion.form>
  );
}

export function ReviewCard({ review, onDelete }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(review.likes || 0);
  const [liked, setLiked] = useState(review.liked_by_user || false);

  const handleLike = async () => {
    if (!user) return toast.error("Sign in to like reviews");
    try {
      const res = await toggleLike(review.id);
      setLiked(res.data.liked);
      setLikes((prev) => (res.data.liked ? prev + 1 : prev - 1));
    } catch {
      toast.error("Failed to like review");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(review.id);
      toast.success("Review deleted");
      onDelete?.(review.id);
    } catch {
      toast.error("Failed to delete review");
    }
  };

  const date = new Date(review.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      className="review-card"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
    >
      <div className="review-header">
        <div className="review-author">
          <div className="review-author-avatar">
            {review.username?.[0]?.toUpperCase() || "?"}
          </div>
          <div>
            <div className="review-author-name">{review.username}</div>
            <div className="review-date">{date}</div>
          </div>
        </div>
        <StarRating rating={review.rating} />
      </div>
      <p className="review-text">{review.review_text}</p>
      <div className="review-actions">
        <button
          className={`review-like-btn ${liked ? "liked" : ""}`}
          onClick={handleLike}
        >
          <FiHeart
            size={14}
            style={{ fill: liked ? "currentColor" : "transparent" }}
          />
          {likes}
        </button>
        {user && (user.id === review.user_id || user.is_admin) && (
          <button
            className="review-like-btn"
            onClick={handleDelete}
            style={{ color: "var(--danger)" }}
          >
            <FiTrash2 size={14} /> Delete
          </button>
        )}
      </div>
    </motion.div>
  );
}

export { StarRating };
