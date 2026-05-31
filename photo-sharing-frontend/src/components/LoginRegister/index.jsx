import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { postModel } from "../../lib/fetchModelData";
import "./styles.css";

const emptyRegistration = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLogin }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);

  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [registration, setRegistration] = useState(emptyRegistration);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState("");
  const [registrationLoading, setRegistrationLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");

    if (!loginName.trim()) {
      setLoginError("Login name is required.");
      return;
    }

    if (!loginPassword) {
      setLoginError("Password is required.");
      return;
    }

    setLoginLoading(true);
    try {
      const user = await postModel("/admin/login", {
        login_name: loginName.trim(),
        password: loginPassword,
      });
      onLogin(user);
      navigate(`/users/${user._id}`);
    } catch (error) {
      setLoginError(error.message || "Login failed.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegistrationChange = (field) => (event) => {
    setRegistration((current) => ({ ...current, [field]: event.target.value }));
    setRegistrationError("");
    setRegistrationSuccess("");
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setRegistrationError("");
    setRegistrationSuccess("");

    if (!registration.login_name.trim()) {
      setRegistrationError("Login name is required.");
      return;
    }
    if (!registration.password) {
      setRegistrationError("Password is required.");
      return;
    }
    if (registration.password !== registration.confirm_password) {
      setRegistrationError("Passwords do not match.");
      return;
    }
    if (!registration.first_name.trim()) {
      setRegistrationError("First name is required.");
      return;
    }
    if (!registration.last_name.trim()) {
      setRegistrationError("Last name is required.");
      return;
    }

    setRegistrationLoading(true);
    try {
      const createdUser = await postModel("/user", {
        login_name: registration.login_name.trim(),
        password: registration.password,
        first_name: registration.first_name.trim(),
        last_name: registration.last_name.trim(),
        location: registration.location.trim(),
        description: registration.description.trim(),
        occupation: registration.occupation.trim(),
      });
      setRegistrationSuccess(
        `Account "${createdUser.login_name}" created. You can now log in.`,
      );
      setRegistration(emptyRegistration);
      setTab(0);
    } catch (error) {
      setRegistrationError(error.message || "Registration failed.");
    } finally {
      setRegistrationLoading(false);
    }
  };

  return (
    <Box className="loginregister-root">
      <Card className="loginregister-card" elevation={3}>
        {tab === 0 && (
          <Box
            className="loginregister-panel loginregister-panel--login"
            component="form"
            onSubmit={handleLogin}
          >
            <Typography className="loginregister-title" component="h1">
              Login
            </Typography>

            {loginError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {loginError}
              </Alert>
            )}

            <TextField
              id="login-name-input"
              label="Username*"
              fullWidth
              value={loginName}
              onChange={(event) => {
                setLoginName(event.target.value);
                setLoginError("");
              }}
              className="loginregister-input loginregister-input--username"
              autoComplete="username"
              autoFocus
            />
            <TextField
              id="login-password-input"
              label="Password*"
              type="password"
              fullWidth
              value={loginPassword}
              onChange={(event) => {
                setLoginPassword(event.target.value);
                setLoginError("");
              }}
              className="loginregister-input loginregister-input--password"
              autoComplete="current-password"
            />
            <Button
              id="login-submit-btn"
              type="submit"
              variant="contained"
              fullWidth
              disabled={loginLoading}
              className="loginregister-btn loginregister-btn--primary"
            >
              {loginLoading ? "LOGGING IN..." : "LOGIN"}
            </Button>

            <Button
              id="create-account-btn"
              type="button"
              variant="outlined"
              fullWidth
              className="loginregister-btn loginregister-btn--secondary"
              onClick={() => {
                setLoginError("");
                setTab(1);
              }}
            >
              CREATE NEW ACCOUNT
            </Button>
          </Box>
        )}

        {tab === 1 && (
          <Box className="loginregister-panel" component="form" onSubmit={handleRegister}>
            <Typography className="loginregister-title" component="h1">
              Create New Account
            </Typography>

            {registrationError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {registrationError}
              </Alert>
            )}
            {registrationSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {registrationSuccess}
              </Alert>
            )}

            <TextField
              id="reg-login-name"
              label="Login Name *"
              fullWidth
              value={registration.login_name}
              onChange={handleRegistrationChange("login_name")}
              className="loginregister-input"
              autoComplete="username"
            />
            <TextField
              id="reg-password"
              label="Password *"
              type="password"
              fullWidth
              value={registration.password}
              onChange={handleRegistrationChange("password")}
              className="loginregister-input"
              autoComplete="new-password"
            />
            <TextField
              id="reg-confirm-password"
              label="Confirm Password *"
              type="password"
              fullWidth
              value={registration.confirm_password}
              onChange={handleRegistrationChange("confirm_password")}
              className="loginregister-input"
              autoComplete="new-password"
              error={
                registration.confirm_password.length > 0 &&
                registration.password !== registration.confirm_password
              }
              helperText={
                registration.confirm_password.length > 0 &&
                registration.password !== registration.confirm_password
                  ? "Passwords do not match."
                  : ""
              }
            />
            <TextField
              id="reg-first-name"
              label="First Name *"
              fullWidth
              value={registration.first_name}
              onChange={handleRegistrationChange("first_name")}
              className="loginregister-input"
            />
            <TextField
              id="reg-last-name"
              label="Last Name *"
              fullWidth
              value={registration.last_name}
              onChange={handleRegistrationChange("last_name")}
              className="loginregister-input"
            />
            <TextField
              id="reg-location"
              label="Location"
              fullWidth
              value={registration.location}
              onChange={handleRegistrationChange("location")}
              className="loginregister-input"
            />
            <TextField
              id="reg-description"
              label="Description"
              fullWidth
              multiline
              rows={2}
              value={registration.description}
              onChange={handleRegistrationChange("description")}
              className="loginregister-input"
            />
            <TextField
              id="reg-occupation"
              label="Occupation"
              fullWidth
              value={registration.occupation}
              onChange={handleRegistrationChange("occupation")}
              className="loginregister-input"
            />

            <Button
              id="register-submit-btn"
              type="submit"
              variant="contained"
              fullWidth
              disabled={registrationLoading}
              className="loginregister-btn loginregister-btn--primary"
            >
              {registrationLoading ? "REGISTERING..." : "REGISTER ME"}
            </Button>

            <Button
              id="back-login-btn"
              type="button"
              variant="outlined"
              fullWidth
              className="loginregister-btn loginregister-btn--secondary"
              onClick={() => {
                setRegistrationError("");
                setRegistrationSuccess("");
                setTab(0);
              }}
            >
              BACK TO LOGIN
            </Button>
          </Box>
        )}
      </Card>
    </Box>
  );
}

export default LoginRegister;
