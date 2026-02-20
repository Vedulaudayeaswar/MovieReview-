import { useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import {
  FiStar,
  FiBookmark,
  FiEdit2,
  FiCalendar,
  FiMessageSquare,
} from "react-icons/fi";
import { getUser, getWatchlist, updateUser } from "../api";
import { useAuth } from "../context/useAuth";
import MovieCard from "../components/MovieCard";
import { StarRating } from "../components/ReviewComponents";
import toast from "react-hot-toast";

export default function Profile() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user: currentUser, dispatch } = useAuth();
  const [profile, setProfile] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "reviews",
  );
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: "", bio: "" });

  const isOwnProfile = currentUser && currentUser.id === parseInt(id);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await getUser(id);
        setProfile(res.data);
        setEditForm({ username: res.data.username, bio: res.data.bio || "" });

        const wlRes = await getWatchlist(id);
        setWatchlist(wlRes.data.watchlist);
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleEditSave = async () => {
    try {
      const res = await updateUser(id, editForm);
      setProfile((prev) => ({ ...prev, ...res.data }));
      dispatch({ type: "UPDATE_USER", payload: res.data });
      setEditing(false);
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update profile");
    }
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: "100vh" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-state" style={{ paddingTop: "120px" }}>
        <h3>User not found</h3>
      </div>
    );
  }

  const joinDate = new Date(profile.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

  return (
    <div className="profile-page">
      <div className="section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar">
              {profile.username[0].toUpperCase()}
            </div>
            <div className="profile-info" style={{ flex: 1 }}>
              {editing ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <input
                    className="form-input"
                    value={editForm.username}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        username: e.target.value,
                      }))
                    }
                    placeholder="Username"
                  />
                  <textarea
                    className="review-textarea"
                    style={{ minHeight: "80px", marginBottom: 0 }}
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    placeholder="Tell us about yourself..."
                  />
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={handleEditSave}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <h1>{profile.username}</h1>
                    {isOwnProfile && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditing(true)}
                      >
                        <FiEdit2 size={14} /> Edit
                      </button>
                    )}
                  </div>
                  {profile.bio && <p className="profile-bio">{profile.bio}</p>}
                  <p
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                      marginTop: "0.3rem",
                    }}
                  >
                    <FiCalendar
                      size={12}
                      style={{ verticalAlign: "middle", marginRight: "0.3rem" }}
                    />
                    Joined {joinDate}
                  </p>
                </>
              )}
              <div className="profile-stats">
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {profile.stats.reviewCount}
                  </div>
                  <div className="profile-stat-label">Reviews</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {profile.stats.avgRating || "—"}
                  </div>
                  <div className="profile-stat-label">Avg Rating</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {profile.stats.watchlistCount}
                  </div>
                  <div className="profile-stat-label">Watchlist</div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="profile-tabs">
            <button
              className={`profile-tab ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <FiMessageSquare
                size={14}
                style={{ marginRight: "0.4rem", verticalAlign: "middle" }}
              />
              Reviews
            </button>
            <button
              className={`profile-tab ${activeTab === "watchlist" ? "active" : ""}`}
              onClick={() => setActiveTab("watchlist")}
            >
              <FiBookmark
                size={14}
                style={{ marginRight: "0.4rem", verticalAlign: "middle" }}
              />
              Watchlist
            </button>
          </div>

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div>
              {profile.reviews.length === 0 ? (
                <div className="empty-state">
                  <FiMessageSquare size={40} />
                  <h3>No reviews yet</h3>
                  <p>
                    {isOwnProfile
                      ? "Start reviewing movies you've watched!"
                      : "This user hasn't written any reviews yet."}
                  </p>
                  {isOwnProfile && (
                    <Link
                      to="/browse"
                      className="btn btn-primary"
                      style={{ marginTop: "1rem" }}
                    >
                      Browse Movies
                    </Link>
                  )}
                </div>
              ) : (
                profile.reviews.map((review, i) => (
                  <motion.div
                    key={review.id}
                    className="review-card"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="review-header">
                      <Link
                        to={`/movie/${review.movie_id}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <img
                          src={review.movie_poster}
                          alt={review.movie_title}
                          style={{
                            width: 40,
                            height: 60,
                            objectFit: "cover",
                            borderRadius: 6,
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                            {review.movie_title}
                          </div>
                          <div className="review-date">
                            {new Date(review.created_at).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </div>
                        </div>
                      </Link>
                      <StarRating rating={review.rating} />
                    </div>
                    <p className="review-text">{review.review_text}</p>
                  </motion.div>
                ))
              )}
            </div>
          )}

          {/* Watchlist Tab */}
          {activeTab === "watchlist" && (
            <div>
              {watchlist.length === 0 ? (
                <div className="empty-state">
                  <FiBookmark size={40} />
                  <h3>Watchlist is empty</h3>
                  <p>
                    {isOwnProfile
                      ? "Add movies to your watchlist to watch later!"
                      : "This user hasn't added any movies yet."}
                  </p>
                  {isOwnProfile && (
                    <Link
                      to="/browse"
                      className="btn btn-primary"
                      style={{ marginTop: "1rem" }}
                    >
                      Browse Movies
                    </Link>
                  )}
                </div>
              ) : (
                <div className="movie-grid">
                  {watchlist.map((item, i) => (
                    <MovieCard
                      key={item.movie_id || item.id}
                      movie={item}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
