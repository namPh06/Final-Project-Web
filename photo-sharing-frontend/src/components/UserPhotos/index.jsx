import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  TextField,
  Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useNavigate, useParams } from "react-router-dom";

import fetchModel, {
  deleteModel,
  getImageUrl,
  postModel,
  putModel,
} from "../../lib/fetchModelData";
import "./styles.css";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function imageFallback(event, fileName) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = `/images/${fileName}`;
}

function CommentItem({ photoId, comment, currentUser, navigate, onUpdate }) {
  const commentUser = comment.user;
  const isOwnComment =
    currentUser && commentUser && String(commentUser._id) === String(currentUser._id);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.comment || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleEditClick = () => {
    setEditText(comment.comment || "");
    setError("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(comment.comment || "");
    setError("");
  };

  const handleSaveEdit = async () => {
    if (!editText.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updatedPhoto = await putModel(`/commentsOfPhoto/${photoId}/${comment._id}`, {
        comment: editText.trim(),
      });
      setIsEditing(false);
      onUpdate(updatedPhoto);
    } catch (requestError) {
      setError(requestError.message || "Failed to edit comment.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this comment?")) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const updatedPhoto = await deleteModel(`/commentsOfPhoto/${photoId}/${comment._id}`);
      onUpdate(updatedPhoto);
    } catch (requestError) {
      setError(requestError.message || "Failed to delete comment.");
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ bgcolor: "#f7f7f7", p: 1.5, borderRadius: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
        <Avatar sx={{ width: 26, height: 26, fontSize: 12 }}>
          {commentUser?.first_name?.[0] || "?"}
        </Avatar>
        <Typography
          variant="body2"
          id={`comment-author-${comment._id}`}
          sx={{
            fontWeight: 700,
            cursor: commentUser?._id ? "pointer" : "default",
          }}
          onClick={() => {
            if (commentUser?._id) {
              navigate(`/users/${commentUser._id}`);
            }
          }}
        >
          {commentUser
            ? `${commentUser.first_name} ${commentUser.last_name}`
            : "Unknown User"}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>
          {formatDate(comment.date_time)}
        </Typography>
      </Box>

      {isEditing ? (
        <Box sx={{ pl: 4.5, mt: 1 }}>
          <TextField
            id={`edit-comment-input-${comment._id}`}
            size="small"
            fullWidth
            multiline
            maxRows={3}
            value={editText}
            onChange={(event) => {
              setEditText(event.target.value);
              setError("");
            }}
            error={!!error}
            helperText={error}
            disabled={saving}
          />
          <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
            <Button
              id={`save-comment-${comment._id}`}
              size="small"
              variant="contained"
              onClick={handleSaveEdit}
              disabled={saving || !editText.trim()}
              sx={{ textTransform: "none" }}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
            <Button
              id={`cancel-comment-${comment._id}`}
              size="small"
              variant="text"
              onClick={handleCancelEdit}
              disabled={saving}
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      ) : (
        <>
          <Typography variant="body2" sx={{ pl: 4.5, mt: 0.5, wordBreak: "break-word" }}>
            {comment.comment}
          </Typography>

          {isOwnComment && (
            <Box sx={{ display: "flex", gap: 3, pl: 4.5, mt: 0.5 }}>
              <Button
                id={`edit-comment-${comment._id}`}
                size="small"
                variant="text"
                onClick={handleEditClick}
                disabled={deleting}
                sx={{ minWidth: "auto", p: 0, textTransform: "uppercase" }}
              >
                Edit
              </Button>
              <Button
                id={`delete-comment-${comment._id}`}
                size="small"
                variant="text"
                color="error"
                onClick={handleDelete}
                disabled={deleting}
                sx={{ minWidth: "auto", p: 0, textTransform: "uppercase" }}
              >
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </Box>
          )}
          {error && (
            <Typography variant="caption" color="error" sx={{ display: "block", pl: 4.5, mt: 0.5 }}>
              {error}
            </Typography>
          )}
        </>
      )}
    </Box>
  );
}

function CommentForm({ photoId, onCommentAdded }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!text.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const updatedPhoto = await postModel(`/commentsOfPhoto/${photoId}`, {
        comment: text.trim(),
      });
      setText("");
      onCommentAdded(updatedPhoto);
    } catch (requestError) {
      setError(requestError.message || "Failed to add comment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", gap: 1, mt: 2 }}>
      <TextField
        id={`comment-input-${photoId}`}
        label="Add a comment"
        size="small"
        fullWidth
        multiline
        maxRows={3}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setError("");
        }}
        error={!!error}
        helperText={error}
        disabled={loading}
      />
      <Button
        id={`comment-submit-${photoId}`}
        type="submit"
        variant="contained"
        disabled={loading || !text.trim()}
        endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendIcon fontSize="small" />}
        sx={{ textTransform: "none", alignSelf: "flex-start" }}
      >
        Post
      </Button>
    </Box>
  );
}

function PhotoCard({ photo, navigate, onUpdate, currentUser }) {
  return (
    <Card elevation={1}>
      <CardMedia
        component="img"
        image={getImageUrl(photo.file_name)}
        alt={photo.file_name}
        onError={(event) => imageFallback(event, photo.file_name)}
        sx={{ width: "100%", maxHeight: 420, objectFit: "contain", bgcolor: "#f5f5f5" }}
      />

      <CardContent>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
          {formatDate(photo.date_time)}
        </Typography>

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          {photo.comments?.length || 0} Comment{photo.comments?.length === 1 ? "" : "s"}
        </Typography>

        {photo.comments && photo.comments.length > 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {photo.comments.map((comment) => (
              <CommentItem
                key={comment._id}
                photoId={String(photo._id)}
                comment={comment}
                currentUser={currentUser}
                navigate={navigate}
                onUpdate={onUpdate}
              />
            ))}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No comments yet.
          </Typography>
        )}

        <CommentForm photoId={String(photo._id)} onCommentAdded={onUpdate} />
      </CardContent>
    </Card>
  );
}

function UserPhotos({
  advancedFeatures,
  loggedInUser,
  onUserStatsChanged,
  refreshKey,
}) {
  const { userId, photoIndex: photoIndexParam } = useParams();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([fetchModel(`/user/${userId}`), fetchModel(`/photosOfUser/${userId}`)])
      .then(([userData, photoData]) => {
        if (!isMounted) {
          return;
        }

        setUser(userData);
        setPhotos(photoData);
        setError("");

        if (photoIndexParam !== undefined) {
          const index = Number.parseInt(photoIndexParam, 10);
          setCurrentIndex(Number.isNaN(index) || index < 0 ? 0 : index);
        } else {
          setCurrentIndex(0);
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message || "Failed to load photos.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId, photoIndexParam, refreshKey]);

  const handlePhotoUpdate = (updatedPhoto) => {
    setPhotos((currentPhotos) =>
      currentPhotos.map((photo) =>
        String(photo._id) === String(updatedPhoto._id) ? updatedPhoto : photo,
      ),
    );
    if (onUserStatsChanged) {
      onUserStatsChanged();
    }
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!user) {
    return (
      <Typography variant="body1" sx={{ p: 2, color: "gray" }}>
        Loading photos...
      </Typography>
    );
  }

  if (photos.length === 0) {
    return (
      <Typography variant="body1" sx={{ p: 2, color: "gray" }}>
        No photos found for this user.
      </Typography>
    );
  }

  if (advancedFeatures) {
    const safeIndex = Math.min(currentIndex, photos.length - 1);
    const photo = photos[safeIndex];

    return (
      <Box className="userphotos-container">
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Photos of {user.first_name} {user.last_name}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 2, gap: 2 }}>
          <Button
            id="stepper-prev-btn"
            variant="contained"
            onClick={() => navigate(`/photos/${userId}/${safeIndex - 1}`)}
            disabled={safeIndex === 0}
            sx={{ textTransform: "none" }}
          >
            Previous
          </Button>
          <Typography variant="body2">
            {safeIndex + 1} / {photos.length}
          </Typography>
          <Button
            id="stepper-next-btn"
            variant="contained"
            onClick={() => navigate(`/photos/${userId}/${safeIndex + 1}`)}
            disabled={safeIndex === photos.length - 1}
            sx={{ textTransform: "none" }}
          >
            Next
          </Button>
        </Box>
        <PhotoCard
          photo={photo}
          navigate={navigate}
          onUpdate={handlePhotoUpdate}
          currentUser={loggedInUser}
        />
      </Box>
    );
  }

  return (
    <Box className="userphotos-container">
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Photos of {user.first_name} {user.last_name}
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {photos.map((photo) => (
          <PhotoCard
            key={photo._id}
            photo={photo}
            navigate={navigate}
            onUpdate={handlePhotoUpdate}
            currentUser={loggedInUser}
          />
        ))}
      </Box>
    </Box>
  );
}

export default UserPhotos;
