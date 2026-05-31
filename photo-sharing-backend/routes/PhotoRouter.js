const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

// ── Multer config for photo uploads ──────────────────────────────────────────
const imagesDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage });

// ── Helper ────────────────────────────────────────────────────────────────────
async function validateUserId(userId, response) {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    response.status(400).send({
      message: `User id "${userId}" is not a valid ObjectId.`,
    });
    return false;
  }

  const userExists = await User.exists({ _id: userId });
  if (!userExists) {
    response.status(400).send({
      message: `No user found with id "${userId}".`,
    });
    return false;
  }

  return true;
}

async function getPhotoWithCommentUsers(photoId) {
  const photo = await Photo.findById(photoId)
    .select("_id user_id comments file_name date_time")
    .lean();

  if (!photo) {
    return null;
  }

  const commenterIds = [
    ...new Set(photo.comments.map((comment) => String(comment.user_id))),
  ];
  const commentUsers =
    commenterIds.length > 0
      ? await User.find({ _id: { $in: commenterIds } })
          .select("_id first_name last_name")
          .lean()
      : [];
  const userMap = new Map(commentUsers.map((user) => [String(user._id), user]));

  return {
    _id: photo._id,
    user_id: photo.user_id,
    file_name: photo.file_name,
    date_time: photo.date_time,
    comments: photo.comments.map((comment) => ({
      _id: comment._id,
      comment: comment.comment,
      date_time: comment.date_time,
      user: userMap.get(String(comment.user_id)) || null,
    })),
  };
}

// ── GET /photosOfUser/:id ─────────────────────────────────────────────────────
router.get("/photosOfUser/:id", authMiddleware, async (request, response) => {
  const { id } = request.params;

  try {
    const isValidUser = await validateUserId(id, response);
    if (!isValidUser) {
      return;
    }

    const photos = await Photo.find({ user_id: id })
      .select("_id user_id comments file_name date_time")
      .lean();

    const commenterIds = [
      ...new Set(
        photos.flatMap((photo) =>
          photo.comments.map((comment) => String(comment.user_id)),
        ),
      ),
    ];

    const commentUsers =
      commenterIds.length > 0
        ? await User.find({ _id: { $in: commenterIds } })
            .select("_id first_name last_name")
            .lean()
        : [];

    const userMap = new Map(
      commentUsers.map((user) => [String(user._id), user]),
    );

    response.json(
      photos.map((photo) => ({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: photo.comments.map((comment) => ({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          user: userMap.get(String(comment.user_id)) || null,
        })),
      })),
    );
  } catch (error) {
    response.status(500).send({
      message: "Unable to fetch photos for this user.",
      error: error.message,
    });
  }
});

// ── GET /commentsOfUser/:id ───────────────────────────────────────────────────
router.get("/commentsOfUser/:id", authMiddleware, async (request, response) => {
  const { id } = request.params;

  try {
    const isValidUser = await validateUserId(id, response);
    if (!isValidUser) {
      return;
    }

    const photos = await Photo.find({ "comments.user_id": id })
      .select("_id user_id file_name comments")
      .lean();

    const comments = photos
      .flatMap((photo) =>
        photo.comments
          .filter((comment) => String(comment.user_id) === id)
          .map((comment) => ({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo: {
              _id: photo._id,
              user_id: photo.user_id,
              file_name: photo.file_name,
            },
          })),
      )
      .sort((left, right) => new Date(right.date_time) - new Date(left.date_time));

    response.json(comments);
  } catch (error) {
    response.status(500).send({
      message: "Unable to fetch comments for this user.",
      error: error.message,
    });
  }
});

// ── POST /commentsOfPhoto/:photo_id ──────────────────────────────────────────
router.post("/commentsOfPhoto/:photo_id", authMiddleware, async (req, res) => {
  const { photo_id } = req.params;
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "Comment text cannot be empty." });
  }

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).json({ message: `Photo id "${photo_id}" is not a valid ObjectId.` });
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).json({ message: `No photo found with id "${photo_id}".` });
    }

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.user._id,
    });

    await photo.save();

    const updatedPhoto = await getPhotoWithCommentUsers(photo_id);
    return res.status(201).json(updatedPhoto);
  } catch (error) {
    return res.status(500).json({ message: "Unable to add comment.", error: error.message });
  }
});

// ── POST /photos/new ──────────────────────────────────────────────────────────
router.put("/commentsOfPhoto/:photo_id/:comment_id", authMiddleware, async (req, res) => {
  const { photo_id, comment_id } = req.params;
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "Comment text cannot be empty." });
  }

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).json({ message: `Photo id "${photo_id}" is not a valid ObjectId.` });
  }

  if (!mongoose.Types.ObjectId.isValid(comment_id)) {
    return res.status(400).json({ message: `Comment id "${comment_id}" is not a valid ObjectId.` });
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).json({ message: `No photo found with id "${photo_id}".` });
    }

    const existingComment = photo.comments.id(comment_id);
    if (!existingComment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (String(existingComment.user_id) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only edit your own comments." });
    }

    existingComment.comment = comment.trim();
    await photo.save();

    const updatedPhoto = await getPhotoWithCommentUsers(photo_id);
    return res.status(200).json(updatedPhoto);
  } catch (error) {
    return res.status(500).json({ message: "Unable to edit comment.", error: error.message });
  }
});

router.delete("/commentsOfPhoto/:photo_id/:comment_id", authMiddleware, async (req, res) => {
  const { photo_id, comment_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).json({ message: `Photo id "${photo_id}" is not a valid ObjectId.` });
  }

  if (!mongoose.Types.ObjectId.isValid(comment_id)) {
    return res.status(400).json({ message: `Comment id "${comment_id}" is not a valid ObjectId.` });
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).json({ message: `No photo found with id "${photo_id}".` });
    }

    const existingComment = photo.comments.id(comment_id);
    if (!existingComment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (String(existingComment.user_id) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only delete your own comments." });
    }

    photo.comments.pull(existingComment._id);
    await photo.save();

    const updatedPhoto = await getPhotoWithCommentUsers(photo_id);
    return res.status(200).json(updatedPhoto);
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete comment.", error: error.message });
  }
});

router.post("/photos/new", authMiddleware, upload.any(), async (req, res) => {
  const file = req.files && req.files[0];

  if (!file) {
    return res.status(400).json({ message: "No photo file was provided." });
  }

  try {
    const newPhoto = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: req.user._id,
      comments: [],
    });

    return res.status(201).json({
      _id: newPhoto._id,
      file_name: newPhoto.file_name,
      date_time: newPhoto.date_time,
      user_id: newPhoto.user_id,
      comments: [],
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to upload photo.", error: error.message });
  }
});

module.exports = router;
