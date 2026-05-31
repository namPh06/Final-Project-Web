import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [photoCount, setPhotoCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([fetchModel(`/user/${userId}`), fetchModel(`/photosOfUser/${userId}`)])
      .then(([userData, photoData]) => {
        if (isMounted) {
          setUser(userData);
          setPhotoCount(photoData.length);
          setError("");
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message || "Failed to load user details.");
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
        Loading user details...
      </Typography>
    );
  }

  return (
    <Box className="userdetail-container" sx={{ p: 2 }}>
      <Card
        elevation={3}
        sx={{
          borderRadius: 3,
          overflow: "visible",
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0fe 100%)",
          maxWidth: 480,
          mx: "auto",
        }}
      >
        <CardContent>
          <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                fontSize: 32,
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
            {user.first_name} {user.last_name}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, minWidth: 90, color: "#555" }}
              >
                Location:
              </Typography>
              <Typography variant="body2">{user.location}</Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, minWidth: 90, color: "#555" }}
              >
                Description:
              </Typography>
              <Typography variant="body2">{user.description}</Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, minWidth: 90, color: "#555" }}
              >
                Occupation:
              </Typography>
              <Typography variant="body2">{user.occupation}</Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, minWidth: 90, color: "#555" }}
              >
                Photos:
              </Typography>
              <Typography variant="body2">
                {photoCount} 
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Button
            id={`view-photos-btn-${user._id}`}
            variant="contained"
            fullWidth
            onClick={() => navigate(`/photos/${user._id}`)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              py: 1,
              background: "linear-gradient(90deg, #1976d2, #42a5f5)",
              "&:hover": {
                background: "linear-gradient(90deg, #1565c0, #1976d2)",
              },
            }}
          >
            View Photos of {user.first_name}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => navigate(`/comments/${user._id}`)}
            sx={{
              mt: 1.5,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              py: 1,
              borderColor: "#1976d2",
              color: "#1976d2",
            }}
          >
            View Comments by {user.first_name}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}

export default UserDetail;
