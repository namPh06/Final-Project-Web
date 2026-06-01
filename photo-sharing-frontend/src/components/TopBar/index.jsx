import React, { useEffect, useRef, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Toolbar,
  Typography,
} from "@mui/material";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import LogoutIcon from "@mui/icons-material/Logout";
import { useLocation, useNavigate } from "react-router-dom";

import fetchModel, { postFormData, postModel } from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({
  advancedFeatures,
  onAdvancedFeaturesChange,
  loggedInUser,
  onLogout,
  onPhotoUploaded,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [contextText, setContextText] = useState("Photo Sharing App");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (!loggedInUser) {
      setContextText("Photo Sharing App");
      return undefined;
    }

    const match = location.pathname.match(/^\/(users|photos|comments)\/([^/]+)/);

    if (!match) {
      setContextText("Photo Sharing App");
      return undefined;
    }

    const [, section, userId] = match;

    fetchModel(`/user/${userId}`)
      .then((user) => {
        if (section === "photos") {
          setContextText(`Photos of ${user.first_name} ${user.last_name}`);
        } else if (section === "comments") {
          setContextText(`Comments by ${user.first_name} ${user.last_name}`);
        } else {
          setContextText(`${user.first_name} ${user.last_name}`);
        }
      })
      .catch(() => {
        setContextText("Photo Sharing App");
      });
  }, [location.pathname, loggedInUser]);

  const handleLogout = async () => {
    await postModel("/admin/logout", {}).catch(() => {});
    onLogout();
    navigate("/login");
  };

  const openUpload = () => {
    setSelectedFile(null);
    setUploadError("");
    setUploadOpen(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeUpload = () => {
    setUploadOpen(false);
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0] || null);
    setUploadError("");
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setUploadError("Please choose a photo first.");
      return;
    }

    const formData = new FormData();
    formData.append("uploadedphoto", selectedFile);

    setUploadError("");

    try {
      await postFormData("/photos/new", formData);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onPhotoUploaded?.();
      navigate(`/photos/${loggedInUser._id}`);
      setUploadOpen(false);
    } catch {
      setUploadError("Upload failed.");
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="static" elevation={1}>
        <Toolbar className="topbar-toolbar">
          <Typography className="topbar-brand" variant="h6" color="inherit">
            Nam's PhotoShareApp
          </Typography>

          <Typography className="topbar-context" variant="h6" color="inherit">
            {contextText}
          </Typography>

          <Box className="topbar-actions">
            {loggedInUser ? (
              <>
                <Box className="topbar-action-group">
                  <Button
                    id="add-photo-btn"
                    variant="outlined"
                    color="inherit"
                    size="small"
                    startIcon={<AddAPhotoIcon fontSize="small" />}
                    onClick={openUpload}
                    className="topbar-button"
                  >
                    Add Photo
                  </Button>
                </Box>

                <Box className="topbar-action-group topbar-action-group--view">
                  <FormControlLabel
                    control={
                      <Checkbox
                        id="advanced-features-checkbox"
                        checked={advancedFeatures || false}
                        onChange={(event) =>
                          onAdvancedFeaturesChange?.(event.target.checked)
                        }
                        size="small"
                        className="topbar-checkbox"
                      />
                    }
                    label={
                      <Typography variant="caption" color="inherit">
                        Enable Advanced Features
                      </Typography>
                    }
                    className="topbar-advanced"
                  />
                </Box>

                <Box className="topbar-action-group topbar-account-group">
                  <Typography className="topbar-greeting" variant="body2" color="inherit">
                    Hi {loggedInUser.first_name} {loggedInUser.last_name}!
                  </Typography>

                  <Button
                    id="logout-btn"
                    variant="outlined"
                    color="inherit"
                    size="small"
                    startIcon={<LogoutIcon fontSize="small" />}
                    onClick={handleLogout}
                    className="topbar-button"
                  >
                    Logout
                  </Button>
                </Box>
              </>
            ) : (
              <Typography className="topbar-login-message" variant="body1" color="inherit">
                Please Login
              </Typography>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Dialog open={uploadOpen} onClose={closeUpload} maxWidth="xs" fullWidth>
        <DialogTitle>Add Photo</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <Button variant="outlined" component="label" sx={{ textTransform: "none" }}>
              {selectedFile ? selectedFile.name : "Choose photo"}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleFileChange}
                id="photo-upload-input"
              />
            </Button>

            {uploadError && (
              <Typography color="error" variant="body2">
                {uploadError}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeUpload} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            id="upload-submit-btn"
            variant="contained"
            onClick={handleUploadSubmit}
            disabled={!selectedFile}
            sx={{ textTransform: "none" }}
          >
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
