import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList({ refreshKey = 0 }) {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    fetchModel("/user/list")
      .then((data) => {
        if (isMounted) {
          setUsers(data);
        }
      })
      .catch((error) => {
        console.error("Error loading users:", error);
      });

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  return (
    <div className="userlist-container">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, px: 2, mt: 1 }}>
        <svg focusable="false" aria-hidden="true" viewBox="0 0 24 24" style={{ fill: '#3f51b5', width: 28, height: 28, marginRight: 8 }}>
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"></path>
        </svg>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1976d2' }}>
          Users
        </Typography>
      </Box>
      <Divider sx={{ borderBottomWidth: 2, borderColor: '#1976d2', mx: 1, mb: 1 }} />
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
                <Avatar sx={{ bgcolor: '#1976d2', width: 32, height: 32, mr: 2, fontSize: 16 }}>
                  {user.first_name[0]}
                </Avatar>
                <ListItemText
                  primary={`${user.first_name} ${user.last_name}`}
                  primaryTypographyProps={{ fontSize: 13, color: 'textPrimary' }}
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
