import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Box,
  Menu,
  Button,
  IconButton,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';

import { IconListCheck, IconMail, IconUser } from '@tabler/icons-react';

import ProfileImg from 'src/assets/images/profile/user-1.jpg';

import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { logout } from './../../../slices/authSlice';
import { useLogoutMutation } from './../../../slices/usersApiSlice';

const Profile = () => {
  const [anchorEl2, setAnchorEl2] = useState(null);
  const handleClick2 = (event) => {
    setAnchorEl2(event.currentTarget);
  };
  const handleClose2 = () => {
    setAnchorEl2(null);
  };

  const { userInfo } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [logoutApiCall] = useLogoutMutation();

  const logoutHandler = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      navigate('/auth/login');
    } catch (err) { }
  };
  return (
    <Box>
      <IconButton
        size="large"
        aria-label="show 11 new notifications"
        color="inherit"
        aria-controls="msgs-menu"
        aria-haspopup="true"
        sx={{
          ...(typeof anchorEl2 === 'object' && {
            color: 'primary.main',
          }),
        }}
        onClick={handleClick2}
      >
        <Avatar
          src={ProfileImg}
          alt={ProfileImg}
          sx={{
            width: 38,
            height: 38,
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            border: '2px solid white',
            transition: 'transform 0.2s ease-in-out',
            '&:hover': {
              transform: 'scale(1.08)',
              boxShadow: '0 4px 12px rgba(25,118,210,0.3)',
            }
          }}
        />
      </IconButton>
      {/* ------------------------------------------- */}
      {/* Message Dropdown */}
      {/* ------------------------------------------- */}
      <Menu
        id="profile-menu"
        anchorEl={anchorEl2}
        keepMounted
        open={Boolean(anchorEl2)}
        onClose={handleClose2}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{
          '& .MuiMenu-paper': {
            width: '260px',
            borderRadius: '16px',
            boxShadow: '0 12px 35px rgba(0,0,0,0.1)',
            padding: '8px 0',
            border: '1px solid #f1f5f9',
            mt: 1.5,
          },
        }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #f1f5f9', mb: 1, textAlign: 'center' }}>
          <Avatar 
            src={ProfileImg} 
            sx={{ width: 56, height: 56, mx: 'auto', mb: 1.5, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} 
          />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1e293b' }}>
            {userInfo?.name || 'Guest User'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.8rem' }}>
            {userInfo?.email || 'admin@smartexam.com'}
          </Typography>
        </Box>

        {[
          { text: 'My Profile', icon: <IconUser stroke={1.5} size="1.3rem" />, to: '/user/profile' },
          { text: 'My Account', icon: <IconMail stroke={1.5} size="1.3rem" />, to: '/user/account' },
          { text: 'Dashboard', icon: <IconListCheck stroke={1.5} size="1.3rem" />, to: '/dashboard' },
        ].map((item, i) => (
          <MenuItem 
            key={i}
            component={Link} 
            to={item.to}
            sx={{
              mx: 1.5,
              my: 0.5,
              borderRadius: '8px',
              px: 2,
              py: 1,
              color: '#475569',
              transition: 'all 0.2s',
              '&:hover': {
                backgroundColor: '#f8fafc',
                color: '#1a73e8',
                '& .MuiListItemIcon-root': { color: '#1a73e8' },
              }
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: '#94a3b8' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primaryTypographyProps={{ sx: { fontWeight: 500 } }}>
              {item.text}
            </ListItemText>
          </MenuItem>
        ))}

        <Box mt={2} py={1} px={3}>
          <Button 
            variant="contained" 
            onClick={logoutHandler} 
            fullWidth
            sx={{
              borderRadius: '10px',
              py: 1,
              backgroundColor: '#fef2f2',
              color: '#dc2626',
              boxShadow: 'none',
              fontWeight: 600,
              border: '1px solid #fecaca',
              '&:hover': {
                backgroundColor: '#fee2e2',
                boxShadow: 'none',
                borderColor: '#fca5a5'
              }
            }}
          >
            Sign Out
          </Button>
        </Box>
      </Menu>
    </Box>
  );
};

export default Profile;
