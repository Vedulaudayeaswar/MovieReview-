const express = require("express");
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const { db } = require("../db/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// GET /users/:id - user profile
router.get("/:id", (req, res) => {
  try {
    const user = db
      .prepare(
        "SELECT id, username, email, profile_picture, bio, created_at FROM users WHERE id = ?",
      )
      .get(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const reviews = db
      .prepare(
        `
      SELECT r.*, m.title as movie_title, m.poster_url as movie_poster
      FROM reviews r
      JOIN movies m ON r.movie_id = m.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `,
      )
      .all(req.params.id);

    const stats = db
      .prepare(
        `
      SELECT COUNT(*) as review_count, AVG(rating) as avg_rating
      FROM reviews WHERE user_id = ?
    `,
      )
      .get(req.params.id);

    const watchlistCount = db
      .prepare("SELECT COUNT(*) as cnt FROM watchlist WHERE user_id = ?")
      .get(req.params.id);

    res.json({
      ...user,
      reviews,
      stats: {
        reviewCount: stats.review_count,
        avgRating: stats.avg_rating
          ? parseFloat(stats.avg_rating.toFixed(1))
          : 0,
        watchlistCount: watchlistCount.cnt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching user" });
  }
});

// PUT /users/:id - update profile
router.put(
  "/:id",
  authMiddleware,
  [
    body("username").optional().trim().isLength({ min: 3, max: 30 }),
    body("bio").optional().trim().isLength({ max: 500 }),
    body("email").optional().isEmail().normalizeEmail(),
  ],
  (req, res) => {
    if (req.user.id !== parseInt(req.params.id) && !req.user.is_admin) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const user = db
        .prepare("SELECT * FROM users WHERE id = ?")
        .get(req.params.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      const { username, email, bio, profile_picture, password } = req.body;

      if (username && username !== user.username) {
        const exists = db
          .prepare("SELECT id FROM users WHERE username = ? AND id != ?")
          .get(username, req.params.id);
        if (exists) return res.status(409).json({ error: "Username taken" });
      }

      let hashedPw = user.password;
      if (password) {
        hashedPw = bcrypt.hashSync(password, 10);
      }

      db.prepare(
        `UPDATE users SET username=?, email=?, bio=?, profile_picture=?, password=? WHERE id=?`,
      ).run(
        username || user.username,
        email || user.email,
        bio !== undefined ? bio : user.bio,
        profile_picture !== undefined ? profile_picture : user.profile_picture,
        hashedPw,
        req.params.id,
      );

      const updated = db
        .prepare(
          "SELECT id, username, email, profile_picture, bio, is_admin, created_at FROM users WHERE id = ?",
        )
        .get(req.params.id);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: "Server error updating profile" });
    }
  },
);

// GET /users/:id/watchlist
router.get("/:id/watchlist", (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const watchlist = db
      .prepare(
        `
      SELECT w.*, m.*
      FROM watchlist w
      JOIN movies m ON w.movie_id = m.id
      WHERE w.user_id = ?
      ORDER BY w.added_at DESC
      LIMIT ? OFFSET ?
    `,
      )
      .all(req.params.id, parseInt(limit), offset);

    const countRow = db
      .prepare("SELECT COUNT(*) as total FROM watchlist WHERE user_id = ?")
      .get(req.params.id);

    res.json({
      watchlist,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countRow.total,
        totalPages: Math.ceil(countRow.total / parseInt(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error fetching watchlist" });
  }
});

// POST /users/:id/watchlist
router.post("/:id/watchlist", authMiddleware, (req, res) => {
  if (req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: "Not authorized" });
  }

  try {
    const { movie_id } = req.body;
    const movie = db
      .prepare("SELECT id FROM movies WHERE id = ?")
      .get(movie_id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    const existing = db
      .prepare("SELECT id FROM watchlist WHERE user_id = ? AND movie_id = ?")
      .get(req.user.id, movie_id);
    if (existing)
      return res.status(409).json({ error: "Movie already in watchlist" });

    db.prepare("INSERT INTO watchlist (user_id, movie_id) VALUES (?, ?)").run(
      req.user.id,
      movie_id,
    );
    res.status(201).json({ message: "Added to watchlist" });
  } catch (err) {
    res.status(500).json({ error: "Server error adding to watchlist" });
  }
});

// DELETE /users/:id/watchlist/:movieId
router.delete("/:id/watchlist/:movieId", authMiddleware, (req, res) => {
  if (req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: "Not authorized" });
  }

  try {
    const result = db
      .prepare("DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?")
      .run(req.user.id, req.params.movieId);
    if (result.changes === 0)
      return res.status(404).json({ error: "Not in watchlist" });
    res.json({ message: "Removed from watchlist" });
  } catch (err) {
    res.status(500).json({ error: "Server error removing from watchlist" });
  }
});

module.exports = router;
