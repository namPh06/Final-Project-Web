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
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loggedInUser) {
      setContextText("Photo Sharing App");
      return undefined;
    }

    let isMounted = true;
    const match = location.pathname.match(/^\/(users|photos|comments)\/([^/]+)/);

    if (!match) {
      setContextText("Photo Sharing App");
      return undefined;
    }

    const [, section, userId] = match;

    fetchModel(`/user/${userId}`)
      .then((user) => {
        if (!isMounted) {
          return;
        }

        if (section === "photos") {
          setContextText(`Photos of ${user.first_name} ${user.last_name}`);
        } else if (section === "comments") {
          setContextText(`Comments by ${user.first_name} ${user.last_name}`);
        } else {
          setContextText(`${user.first_name} ${user.last_name}`);
        }
      })
      .catch(() => {
        if (isMounted) {
          setContextText("Photo Sharing App");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [location.pathname, loggedInUser]);

  const handleLogout = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch {
      // The client still clears its token if the server already considers it logged out.
    }

    onLogout();
    navigate("/login");
  };

  const openUpload = () => {
    setSelectedFile(null);
    setUploadError("");
    setUploadSuccess("");
    setUploadOpen(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeUpload = () => {
    if (!uploading) {
      setUploadOpen(false);
    }
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0] || null);
    setUploadError("");
    setUploadSuccess("");
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setUploadError("Please choose a photo first.");
      return;
    }

    const formData = new FormData();
    formData.append("uploadedphoto", selectedFile);

    setUploading(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      await postFormData("/photos/new", formData);
      setSelectedFile(null);
      setUploadSuccess("Photo uploaded.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      if (onPhotoUploaded) {
        onPhotoUploaded();
      }
      navigate(`/photos/${loggedInUser._id}`);
      setTimeout(() => setUploadOpen(false), 700);
    } catch (error) {
      setUploadError(error.message || "Upload failed.");
    } finally {
      setUploading(false);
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
                          onAdvancedFeaturesChange &&
                          onAdvancedFeaturesChange(event.target.checked)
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
            {uploadSuccess && (
              <Typography color="success.main" variant="body2">
                {uploadSuccess}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeUpload} disabled={uploading} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            id="upload-submit-btn"
            variant="contained"
            onClick={handleUploadSubmit}
            disabled={uploading || !selectedFile}
            sx={{ textTransform: "none" }}
          >
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
