const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
const mongoose = require("mongoose");
const { authMiddleware } = require("../middleware/authMiddleware");

router.get("/list", authMiddleware, async (request, response) => {
  try {
    const [users, photoCounts, commentCounts] = await Promise.all([
      User.find({}).select("_id first_name last_name").lean(),
      Photo.aggregate([
        {
          $group: {
            _id: "$user_id",
            photo_count: { $sum: 1 },
          },
        },
      ]),
      Photo.aggregate([
        { $unwind: "$comments" },
        {
          $group: {
            _id: "$comments.user_id",
            comment_count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const photoCountMap = new Map(
      photoCounts.map((item) => [String(item._id), item.photo_count]),
    );
    const commentCountMap = new Map(
      commentCounts.map((item) => [String(item._id), item.comment_count]),
    );

    response.json(
      users.map((user) => ({
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photo_count: photoCountMap.get(String(user._id)) || 0,
        comment_count: commentCountMap.get(String(user._id)) || 0,
      })),
    );
  } catch (error) {
    response.status(500).send({
      message: "Unable to fetch users.",
      error: error.message,
    });
  }
});

router.get("/:id", authMiddleware, async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).send({
      message: `User id "${id}" is not a valid ObjectId.`,
    });
  }

  try {
    const user = await User.findById(id)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response.status(400).send({
        message: `No user found with id "${id}".`,
      });
    }

    response.json(user);
  } catch (error) {
    response.status(500).send({
      message: "Unable to fetch user details.",
      error: error.message,
    });
  }
});

module.exports = router;
