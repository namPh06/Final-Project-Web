import "./App.css";

import React, { useEffect, useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";

import LoginRegister from "./components/LoginRegister";
import TopBar from "./components/TopBar";
import UserComments from "./components/UserComments";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";

const App = () => {
  const [advancedFeatures, setAdvancedFeatures] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);
  const [userStatsRefreshKey, setUserStatsRefreshKey] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("photo_app_token");
    const savedUser = localStorage.getItem("photo_app_user");

    if (!token || !savedUser) {
      return;
    }

    try {
      setLoggedInUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem("photo_app_user");
      localStorage.removeItem("photo_app_token");
    }
  }, []);

  const handleLogin = (user) => {
    const { token, ...userForStorage } = user;
    setLoggedInUser(userForStorage);
    localStorage.setItem("photo_app_user", JSON.stringify(userForStorage));
    if (token) {
      localStorage.setItem("photo_app_token", token);
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    localStorage.removeItem("photo_app_token");
    localStorage.removeItem("photo_app_user");
  };

  const handlePhotoUploaded = () => {
    setPhotoRefreshKey((value) => value + 1);
    setUserStatsRefreshKey((value) => value + 1);
  };

  const handleUserStatsChanged = () => {
    setUserStatsRefreshKey((value) => value + 1);
  };

  return (
    <Router>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            advancedFeatures={advancedFeatures}
            loggedInUser={loggedInUser}
            onAdvancedFeaturesChange={setAdvancedFeatures}
            onLogout={handleLogout}
            onPhotoUploaded={handlePhotoUploaded}
          />
        </Grid>

        {!loggedInUser ? (
          <Grid item xs={12}>
            <Paper className="main-grid-item main-grid-item-login">
              <Routes>
                <Route path="*" element={<LoginRegister onLogin={handleLogin} />} />
              </Routes>
            </Paper>
          </Grid>
        ) : (
          <>
            <Grid item sm={3} xs={12}>
              <Paper className="main-grid-item">
                <UserList refreshKey={userStatsRefreshKey} />
              </Paper>
            </Grid>
            <Grid item sm={9} xs={12}>
              <Paper className="main-grid-item">
                <Routes>
                  <Route
                    path="/"
                    element={<Navigate to={`/users/${loggedInUser._id}`} replace />}
                  />
                  <Route path="/users/:userId" element={<UserDetail />} />
                  <Route
                    path="/photos/:userId"
                    element={
                      <UserPhotos
                        advancedFeatures={advancedFeatures}
                        loggedInUser={loggedInUser}
                        onUserStatsChanged={handleUserStatsChanged}
                        refreshKey={photoRefreshKey}
                      />
                    }
                  />
                  <Route
                    path="/photos/:userId/:photoIndex"
                    element={
                      <UserPhotos
                        advancedFeatures={advancedFeatures}
                        loggedInUser={loggedInUser}
                        onUserStatsChanged={handleUserStatsChanged}
                        refreshKey={photoRefreshKey}
                      />
                    }
                  />
                  <Route path="/comments/:userId" element={<UserComments />} />
                  <Route path="/users" element={<UserList refreshKey={userStatsRefreshKey} />} />
                  <Route path="/login" element={<Navigate to="/" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Paper>
            </Grid>
          </>
        )}
      </Grid>
    </Router>
  );
};

export default App;
