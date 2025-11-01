import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  AccountCircle,
  Dashboard,
  ExitToApp,
  LocalParking,
  Person,
  AdminPanelSettings
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/');
  };

  const handleMenuClick = (path: string) => {
    navigate(path);
    handleClose();
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'owner':
        return 'warning';
      default:
        return 'primary';
    }
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar>
        {/* Logo/Brand */}
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            cursor: 'pointer',
            mr: 2
          }}
          onClick={() => navigate('/')}
        >
          <LocalParking sx={{ mr: 1 }} />
          <Typography
            variant="h6"
            component="div"
            sx={{ 
              fontWeight: 'bold',
              display: { xs: 'none', sm: 'block' }
            }}
          >
            E-Parking
          </Typography>
        </Box>

        {/* Navigation Links */}
        <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 2 }}>
          <Button
            color={isActive('/search') ? 'secondary' : 'inherit'}
            onClick={() => navigate('/search')}
          >
            Find Parking
          </Button>
          {user && (
            <Button
              color={isActive('/bookings') ? 'secondary' : 'inherit'}
              onClick={() => navigate('/bookings')}
            >
              My Bookings
            </Button>
          )}
        </Box>

        {/* User Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {user ? (
            <>
              {/* Role Badge */}
              <Chip
                label={user.role.toUpperCase()}
                size="small"
                color={getRoleColor(user.role) as any}
                sx={{ display: { xs: 'none', sm: 'block' } }}
              />
              
              {/* User Menu */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography
                  variant="body2"
                  sx={{ 
                    mr: 1, 
                    display: { xs: 'none', sm: 'block' }
                  }}
                >
                  {user.firstName}
                </Typography>
                <IconButton
                  size="large"
                  aria-label="account of current user"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleMenu}
                  color="inherit"
                >
                  <Avatar
                    sx={{ width: 32, height: 32 }}
                    src={user.profileImage}
                  >
                    {user.firstName.charAt(0)}
                  </Avatar>
                </IconButton>
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorEl}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  <MenuItem onClick={() => handleMenuClick('/dashboard')}>
                    <Dashboard sx={{ mr: 1 }} /> Dashboard
                  </MenuItem>
                  <MenuItem onClick={() => handleMenuClick('/profile')}>
                    <Person sx={{ mr: 1 }} /> Profile
                  </MenuItem>
                  {['admin', 'owner'].includes(user.role) && (
                    <MenuItem onClick={() => handleMenuClick('/admin')}>
                      <AdminPanelSettings sx={{ mr: 1 }} /> Admin Panel
                    </MenuItem>
                  )}
                  <MenuItem onClick={handleLogout}>
                    <ExitToApp sx={{ mr: 1 }} /> Logout
                  </MenuItem>
                </Menu>
              </Box>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                color="inherit"
                onClick={() => navigate('/login')}
                variant={isActive('/login') ? 'outlined' : 'text'}
              >
                Login
              </Button>
              <Button
                color="secondary"
                onClick={() => navigate('/register')}
                variant={isActive('/register') ? 'contained' : 'outlined'}
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              >
                Sign Up
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
