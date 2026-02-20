const express = require("express");
const { body, query, validationResult } = require("express-validator");
const { db } = require("../db/database");
const {
  authMiddleware,
  optionalAuth,
  adminOnly,
} = require("../middleware/auth");

const router = express.Router();

// GET /movies - all movies with pagination and filtering
router.get("/", optionalAuth, (req, res) => {
  try {
    let {
      page = 1,
      limit = 12,
      genre,
      year,
      rating,
      search,
      sort = "created_at",
      order = "desc",
      featured,
    } = req.query;
    page = parseInt(page);
    limit = Math.min(parseInt(limit), 50);
    const offset = (page - 1) * limit;

    let where = [];
    let params = [];

    if (genre) {
      where.push("genre LIKE ?");
      params.push(`%${genre}%`);
    }
    if (year) {
      where.push("release_year = ?");
      params.push(parseInt(year));
    }
    if (rating) {
      where.push("average_rating >= ?");
      params.push(parseFloat(rating));
    }
    if (search) {
      where.push("(title LIKE ? OR director LIKE ? OR cast_members LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (featured === "true") {
      where.push("featured = 1");
    }

    const whereClause = where.length > 0 ? "WHERE " + where.join(" AND ") : "";
    const allowedSorts = [
      "created_at",
      "title",
      "release_year",
      "average_rating",
      "total_reviews",
    ];
    const sortCol = allowedSorts.includes(sort) ? sort : "created_at";
    const sortOrder = order === "asc" ? "ASC" : "DESC";

    const countRow = db
      .prepare(`SELECT COUNT(*) as total FROM movies ${whereClause}`)
      .get(...params);
    const movies = db
      .prepare(
        `SELECT * FROM movies ${whereClause} ORDER BY ${sortCol} ${sortOrder} LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset);

    res.json({
      movies,
      pagination: {
        page,
        limit,
        total: countRow.total,
        totalPages: Math.ceil(countRow.total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching movies" });
  }
});

// GET /movies/genres - get all unique genres
router.get("/genres", (req, res) => {
  try {
    const rows = db.prepare("SELECT DISTINCT genre FROM movies").all();
    const genres = new Set();
    rows.forEach((r) =>
      r.genre.split(",").forEach((g) => genres.add(g.trim())),
    );
    res.json([...genres].sort());
  } catch (err) {
    res.status(500).json({ error: "Server error fetching genres" });
  }
});

// GET /movies/:id - single movie with reviews
router.get("/:id", optionalAuth, (req, res) => {
  try {
    const movie = db
      .prepare("SELECT * FROM movies WHERE id = ?")
      .get(req.params.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    const reviews = db
      .prepare(
        `
      SELECT r.*, u.username, u.profile_picture 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.movie_id = ? 
      ORDER BY r.created_at DESC
    `,
      )
      .all(req.params.id);

    let inWatchlist = false;
    let userReview = null;
    if (req.user) {
      const wl = db
        .prepare("SELECT id FROM watchlist WHERE user_id = ? AND movie_id = ?")
        .get(req.user.id, req.params.id);
      inWatchlist = !!wl;
      userReview = reviews.find((r) => r.user_id === req.user.id) || null;
    }

    res.json({ ...movie, reviews, inWatchlist, userReview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching movie" });
  }
});

// POST /movies - add movie (admin only)
router.post(
  "/",
  authMiddleware,
  adminOnly,
  [
    body("title").trim().notEmpty(),
    body("genre").trim().notEmpty(),
    body("release_year").isInt({ min: 1888, max: 2030 }),
    body("director").trim().notEmpty(),
    body("cast_members").trim().notEmpty(),
    body("synopsis").trim().notEmpty(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const {
        title,
        genre,
        release_year,
        director,
        cast_members,
        synopsis,
        poster_url,
        backdrop_url,
        trailer_url,
        featured,
      } = req.body;
      const result = db
        .prepare(
          "INSERT INTO movies (title, genre, release_year, director, cast_members, synopsis, poster_url, backdrop_url, trailer_url, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .run(
          title,
          genre,
          release_year,
          director,
          cast_members,
          synopsis,
          poster_url || "",
          backdrop_url || "",
          trailer_url || "",
          featured ? 1 : 0,
        );

      const movie = db
        .prepare("SELECT * FROM movies WHERE id = ?")
        .get(result.lastInsertRowid);
      res.status(201).json(movie);
    } catch (err) {
      res.status(500).json({ error: "Server error adding movie" });
    }
  },
);

// PUT /movies/:id - update movie (admin only)
router.put("/:id", authMiddleware, adminOnly, (req, res) => {
  try {
    const movie = db
      .prepare("SELECT * FROM movies WHERE id = ?")
      .get(req.params.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    const {
      title,
      genre,
      release_year,
      director,
      cast_members,
      synopsis,
      poster_url,
      backdrop_url,
      trailer_url,
      featured,
    } = req.body;
    db.prepare(
      `UPDATE movies SET title=?, genre=?, release_year=?, director=?, cast_members=?, synopsis=?, poster_url=?, backdrop_url=?, trailer_url=?, featured=? WHERE id=?`,
    ).run(
      title || movie.title,
      genre || movie.genre,
      release_year || movie.release_year,
      director || movie.director,
      cast_members || movie.cast_members,
      synopsis || movie.synopsis,
      poster_url !== undefined ? poster_url : movie.poster_url,
      backdrop_url !== undefined ? backdrop_url : movie.backdrop_url,
      trailer_url !== undefined ? trailer_url : movie.trailer_url,
      featured !== undefined ? (featured ? 1 : 0) : movie.featured,
      req.params.id,
    );

    const updated = db
      .prepare("SELECT * FROM movies WHERE id = ?")
      .get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Server error updating movie" });
  }
});

// DELETE /movies/:id (admin only)
router.delete("/:id", authMiddleware, adminOnly, (req, res) => {
  try {
    const result = db
      .prepare("DELETE FROM movies WHERE id = ?")
      .run(req.params.id);
    if (result.changes === 0)
      return res.status(404).json({ error: "Movie not found" });
    res.json({ message: "Movie deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error deleting movie" });
  }
});

module.exports = router;
