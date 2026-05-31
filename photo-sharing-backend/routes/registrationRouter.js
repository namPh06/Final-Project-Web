const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");

const router = express.Router();

/**
 * POST /user
 * Register a new user.
 * Body: { login_name, password, first_name, last_name, location, description, occupation }
 * Returns: { login_name }
 */
router.post("/user", async (req, res) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = req.body;

  // Validate required fields
  if (!login_name || !login_name.trim()) {
    return res.status(400).json({ message: "login_name is required." });
  }
  if (!password || !password.trim()) {
    return res.status(400).json({ message: "password is required." });
  }
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ message: "first_name is required." });
  }
  if (!last_name || !last_name.trim()) {
    return res.status(400).json({ message: "last_name is required." });
  }

  try {
    // Check if login_name already exists
    const existing = await User.findOne({ login_name: login_name.trim() }).lean();
    if (existing) {
      return res.status(400).json({ message: `The login name "${login_name}" is already taken.` });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      login_name: login_name.trim(),
      password: hashedPassword,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location ? location.trim() : "",
      description: description ? description.trim() : "",
      occupation: occupation ? occupation.trim() : "",
    });

    return res.status(201).json({ login_name: newUser.login_name });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: `The login name "${login_name}" is already taken.` });
    }
    return res.status(500).json({ message: "Server error during registration.", error: error.message });
  }
});

module.exports = router;
