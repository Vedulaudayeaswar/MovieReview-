const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { db } = require("../db/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// Register
router.post(
  "/register",
  [
    body("username")
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be 3-30 characters"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password } = req.body;

    try {
      const existing = db
        .prepare("SELECT id FROM users WHERE username = ? OR email = ?")
        .get(username, email);
      if (existing) {
        return res
          .status(409)
          .json({ error: "Username or email already exists" });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db
        .prepare(
          "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
        )
        .run(username, email, hashedPassword);

      const user = db
        .prepare(
          "SELECT id, username, email, profile_picture, bio, is_admin, created_at FROM users WHERE id = ?",
        )
        .get(result.lastInsertRowid);

      const token = jwt.sign(
        { id: user.id, username: user.username, is_admin: user.is_admin },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.status(201).json({ user, token });
    } catch (err) {
      res.status(500).json({ error: "Server error during registration" });
    }
  },
);

// Login
router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, is_admin: user.is_admin },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
      );

      const { password: _, ...userData } = user;
      res.json({ user: userData, token });
    } catch (err) {
      res.status(500).json({ error: "Server error during login" });
    }
  },
);

// Get current user
router.get("/me", authMiddleware, (req, res) => {
  try {
    const user = db
      .prepare(
        "SELECT id, username, email, profile_picture, bio, is_admin, created_at FROM users WHERE id = ?",
      )
      .get(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
