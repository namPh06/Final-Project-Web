import React, { useEffect, useState } from "react";
import { Avatar, Box, Chip, Divider, List, ListItem, ListItemButton, ListItemText, Typography } from "@mui/material";
import GroupIcon from "@mui/icons-material/Group";
import { useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList({ refreshKey = 0 }) {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchModel("/user/list")
      .then((data) => setUsers(data))
      .catch(() => setUsers([]));
  }, [refreshKey]);

  return (
    <div className="userlist-container">
      <Box sx={{ display: "flex", alignItems: "center", mb: 1, px: 2, mt: 1 }}>
        <GroupIcon sx={{ color: "#3f51b5", width: 28, height: 28, mr: 1 }} />
        <Typography variant="h6" sx={{ fontWeight: 600, color: "#1976d2" }}>
          Users
        </Typography>
      </Box>
      <Divider sx={{ borderBottomWidth: 2, borderColor: "#1976d2", mx: 1, mb: 1 }} />
      <List component="nav">
        {users.map((user) => (
          <React.Fragment key={user._id}>
            <ListItem
              secondaryAction={
                <Box className="userlist-counts">
                  <Chip
                    label={user.photo_count || 0}
                    size="small"
                    className="userlist-chip userlist-chip--photos"
                  />
                  <Chip
                    label={user.comment_count || 0}
                    size="small"
                    clickable
                    onClick={() => navigate(`/comments/${user._id}`)}
                    className="userlist-chip userlist-chip--comments"
                  />
                </Box>
              }
            >
              <ListItemButton
                id={`user-list-item-${user._id}`}
                onClick={() => navigate(`/users/${user._id}`)}
                sx={{ borderRadius: 1 }}
              >
                <Avatar sx={{ bgcolor: "#1976d2", width: 32, height: 32, mr: 2, fontSize: 16 }}>
                  {user.first_name[0]}
                </Avatar>
                <ListItemText
                  primary={`${user.first_name} ${user.last_name}`}
                  primaryTypographyProps={{ fontSize: 13, color: "textPrimary" }}
                />
              </ListItemButton>
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;
