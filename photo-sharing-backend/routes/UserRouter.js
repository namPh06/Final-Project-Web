const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
const mongoose = require("mongoose");
const { authMiddleware } = require("../middleware/authMiddleware");

router.get("/list", authMiddleware, async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    const usersWithPhotoCount = await Promise.all(
      users.map(async (user) => {
        const photosWithComments = await Photo.find({ "comments.user_id": user._id })
          .select("comments.user_id")
          .lean();
        const commentCount = photosWithComments.reduce(
          (count, photo) =>
            count +
            photo.comments.filter(
              (comment) => String(comment.user_id) === String(user._id),
            ).length,
          0,
        );

        return {
          _id: user._id,
          first_name: user.first_name,
          last_name: user.last_name,
          photo_count: await Photo.countDocuments({ user_id: user._id }),
          comment_count: commentCount,
        };
      }),
    );

    response.json(usersWithPhotoCount);
  } catch {
    response.status(500).send({
      message: "Unable to fetch users.",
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
  } catch {
    response.status(500).send({
      message: "Unable to fetch user details.",
    });
  }
});

module.exports = router;
