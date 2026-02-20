const express = require("express");
const { body, validationResult } = require("express-validator");
const { db } = require("../db/database");
const { authMiddleware, optionalAuth } = require("../middleware/auth");

const router = express.Router();

// GET /movies/:id/reviews
router.get("/movies/:id/reviews", optionalAuth, (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = "created_at",
      order = "desc",
    } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const reviews = db
      .prepare(
        `
      SELECT r.*, u.username, u.profile_picture
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.movie_id = ?
      ORDER BY r.${sort === "rating" ? "rating" : "created_at"} ${order === "asc" ? "ASC" : "DESC"}
      LIMIT ? OFFSET ?
    `,
      )
      .all(req.params.id, parseInt(limit), offset);

    const countRow = db
      .prepare("SELECT COUNT(*) as total FROM reviews WHERE movie_id = ?")
      .get(req.params.id);

    // Check which reviews current user liked
    if (req.user) {
      const likedReviews = db
        .prepare("SELECT review_id FROM review_likes WHERE user_id = ?")
        .all(req.user.id);
      const likedSet = new Set(likedReviews.map((l) => l.review_id));
      reviews.forEach((r) => {
        r.liked_by_user = likedSet.has(r.id);
      });
    }

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countRow.total,
        totalPages: Math.ceil(countRow.total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching reviews" });
  }
});

// POST /movies/:id/reviews
router.post(
  "/movies/:id/reviews",
  authMiddleware,
  [
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
    body("review_text")
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Review must be 10-2000 characters"),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const movie = db
        .prepare("SELECT id FROM movies WHERE id = ?")
        .get(req.params.id);
      if (!movie) return res.status(404).json({ error: "Movie not found" });

      const existing = db
        .prepare("SELECT id FROM reviews WHERE user_id = ? AND movie_id = ?")
        .get(req.user.id, req.params.id);
      if (existing)
        return res
          .status(409)
          .json({ error: "You have already reviewed this movie" });

      const { rating, review_text } = req.body;
      const result = db
        .prepare(
          "INSERT INTO reviews (user_id, movie_id, rating, review_text) VALUES (?, ?, ?, ?)",
        )
        .run(req.user.id, req.params.id, rating, review_text);

      // Update movie average rating
      db.prepare(
        `
      UPDATE movies SET 
        average_rating = (SELECT AVG(rating) FROM reviews WHERE movie_id = ?),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE movie_id = ?)
      WHERE id = ?
    `,
      ).run(req.params.id, req.params.id, req.params.id);

      const review = db
        .prepare(
          `
      SELECT r.*, u.username, u.profile_picture 
      FROM reviews r JOIN users u ON r.user_id = u.id 
      WHERE r.id = ?
    `,
        )
        .get(result.lastInsertRowid);

      res.status(201).json(review);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error submitting review" });
    }
  },
);

// PUT /reviews/:id - update review
router.put(
  "/reviews/:id",
  authMiddleware,
  [
    body("rating").optional().isInt({ min: 1, max: 5 }),
    body("review_text").optional().trim().isLength({ min: 10, max: 2000 }),
  ],
  (req, res) => {
    try {
      const review = db
        .prepare("SELECT * FROM reviews WHERE id = ?")
        .get(req.params.id);
      if (!review) return res.status(404).json({ error: "Review not found" });
      if (review.user_id !== req.user.id && !req.user.is_admin) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const { rating, review_text } = req.body;
      db.prepare(
        "UPDATE reviews SET rating = ?, review_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      ).run(
        rating || review.rating,
        review_text || review.review_text,
        req.params.id,
      );

      // Update movie average
      db.prepare(
        `
      UPDATE movies SET 
        average_rating = (SELECT AVG(rating) FROM reviews WHERE movie_id = ?),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE movie_id = ?)
      WHERE id = ?
    `,
      ).run(review.movie_id, review.movie_id, review.movie_id);

      const updated = db
        .prepare(
          `
      SELECT r.*, u.username, u.profile_picture 
      FROM reviews r JOIN users u ON r.user_id = u.id 
      WHERE r.id = ?
    `,
        )
        .get(req.params.id);

      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: "Server error updating review" });
    }
  },
);

// DELETE /reviews/:id
router.delete("/reviews/:id", authMiddleware, (req, res) => {
  try {
    const review = db
      .prepare("SELECT * FROM reviews WHERE id = ?")
      .get(req.params.id);
    if (!review) return res.status(404).json({ error: "Review not found" });
    if (review.user_id !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({ error: "Not authorized" });
    }

    db.prepare("DELETE FROM reviews WHERE id = ?").run(req.params.id);

    db.prepare(
      `
      UPDATE movies SET 
        average_rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE movie_id = ?), 0),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE movie_id = ?)
      WHERE id = ?
    `,
    ).run(review.movie_id, review.movie_id, review.movie_id);

    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error deleting review" });
  }
});

// POST /reviews/:id/like - toggle like
router.post("/reviews/:id/like", authMiddleware, (req, res) => {
  try {
    const review = db
      .prepare("SELECT * FROM reviews WHERE id = ?")
      .get(req.params.id);
    if (!review) return res.status(404).json({ error: "Review not found" });

    const existing = db
      .prepare(
        "SELECT id FROM review_likes WHERE user_id = ? AND review_id = ?",
      )
      .get(req.user.id, req.params.id);
    if (existing) {
      db.prepare("DELETE FROM review_likes WHERE id = ?").run(existing.id);
      db.prepare("UPDATE reviews SET likes = likes - 1 WHERE id = ?").run(
        req.params.id,
      );
      res.json({ liked: false });
    } else {
      db.prepare(
        "INSERT INTO review_likes (user_id, review_id) VALUES (?, ?)",
      ).run(req.user.id, req.params.id);
      db.prepare("UPDATE reviews SET likes = likes + 1 WHERE id = ?").run(
        req.params.id,
      );
      res.json({ liked: true });
    }
  } catch (err) {
    res.status(500).json({ error: "Server error toggling like" });
  }
});

module.exports = router;
