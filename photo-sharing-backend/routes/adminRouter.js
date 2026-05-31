const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * POST /admin/login
 * Body: { login_name, password }
 * Returns: { _id, first_name, last_name, login_name, token }
 */
router.post("/login", async (req, res) => {
  const { login_name, password } = req.body;

  if (!login_name) {
    return res.status(400).json({ message: "login_name is required." });
  }

  try {
    const user = await User.findOne({ login_name }).lean();

    if (!user) {
      return res.status(400).json({ message: `No account found with login name "${login_name}".` });
    }

    // If user has a password set, verify it; otherwise reject
    if (!user.password) {
      return res.status(400).json({ message: "This account has no password set. Please re-run dbLoad.js." });
    }

    const passwordMatch = await bcrypt.compare(password || "", user.password);
    if (!passwordMatch) {
      return res.status(400).json({ message: "Incorrect password." });
    }

    const payload = {
      _id: String(user._id),
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "2h" });

    return res.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error during login.", error: error.message });
  }
});

/**
 * POST /admin/logout
 * Body: {} (empty)
 * The token is deleted on the client side. We just validate that a token was provided.
 */
router.post("/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(400).json({ message: "No user is currently logged in." });
  }
  return res.status(200).json({ message: "Logged out successfully." });
});

module.exports = router;
