import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import fetchModel, { getImageUrl } from "../../lib/fetchModelData";

import "./styles.css";

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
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

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([fetchModel(`/user/${userId}`), fetchModel(`/commentsOfUser/${userId}`)])
      .then(([userData, commentsData]) => {
        if (!isMounted) {
          return;
        }

        setUser(userData);
        setComments(commentsData);
        setError("");
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message || "Failed to load comments.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!user) {
    return (
      <Typography variant="body1" sx={{ p: 2, color: "gray" }}>
        Loading comments...
      </Typography>
    );
  }

  return (
    <Box className="usercomments-container" sx={{ p: 2 }}>
      <Card
        elevation={3}
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0fe 100%)",
          maxWidth: 760,
          mx: "auto",
        }}
      >
        <CardContent>
          <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
            <Avatar
              sx={{
                width: 72,
                height: 72,
                fontSize: 28,
                fontWeight: 700,
                background: "linear-gradient(135deg, #1976d2, #42a5f5)",
                boxShadow: 3,
              }}
            >
              {user.first_name[0]}
            </Avatar>
          </Box>

          <Typography
            variant="h5"
            align="center"
            sx={{ fontWeight: 700, color: "#1565c0", mb: 0.5 }}
          >
            Comments by {user.first_name} {user.last_name}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {comments.length === 0 ? (
            <Typography align="center" color="text.secondary">
              This user has not written any comments yet.
            </Typography>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {comments.map((comment) => (
                <Card
                  key={comment._id}
                  elevation={1}
                  sx={{
                    display: "flex",
                    gap: 2,
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid #d9e7fb",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                  onClick={() => navigate(`/photos/${comment.photo.user_id}`)}
                >
                  <CardMedia
                    component="img"
                    image={getImageUrl(comment.photo.file_name)}
                    alt={comment.photo.file_name}
                    onError={(event) => imageFallback(event, comment.photo.file_name)}
                    sx={{
                      width: 120,
                      height: 90,
                      borderRadius: 2,
                      objectFit: "cover",
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mb: 1 }}
                    >
                      {formatDate(comment.date_time)}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 500, color: "#29455e" }}
                    >
                      {comment.comment}
                    </Typography>
                  </Box>
                </Card>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default UserComments;
