import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip
} from '@mui/material';
import {
  Person,
  Edit,
  Save,
  Cancel,
  DirectionsCar,
  Add,
  Delete,
  Lock,
  Email,
  Phone,
  PhotoCamera
} from '@mui/icons-material';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import { VehicleInfo } from '../types/user';

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [vehicleDialog, setVehicleDialog] = useState(false);
  const [vehicleData, setVehicleData] = useState<Partial<VehicleInfo>>({
    licensePlate: '',
    make: '',
    model: '',
    color: '',
    year: new Date().getFullYear(),
    isDefault: false
  });
  
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{ [key: string]: string }>({});
  
  const handleProfileUpdate = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      await updateProfile(profileData);
      setSuccess('Profile updated successfully');
      setEditMode(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };
  
  const handlePasswordChange = async () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setPasswordErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      await authService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      setSuccess('Password changed successfully');
      setPasswordDialog(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddVehicle = async () => {
    if (!vehicleData.licensePlate?.trim()) {
      setError('License plate is required');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      await authService.addVehicle(vehicleData);
      setSuccess('Vehicle added successfully');
      setVehicleDialog(false);
      setVehicleData({
        licensePlate: '',
        make: '',
        model: '',
        color: '',
        year: new Date().getFullYear(),
        isDefault: false
      });
      // Refresh user data
      window.location.reload(); // In a real app, you'd update the context
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };
  
  const handleRemoveVehicle = async (licensePlate: string) => {
    if (!window.confirm('Are you sure you want to remove this vehicle?')) {
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      await authService.removeVehicle(licensePlate);
      setSuccess('Vehicle removed successfully');
      // Refresh user data
      window.location.reload(); // In a real app, you'd update the context
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to remove vehicle');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCancel = () => {
    setProfileData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
    setEditMode(false);
    setError(null);
  };
  
  if (!user) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h6">
          Please log in to view your profile
        </Typography>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Person fontSize="large" color="primary" />
        My Profile
      </Typography>
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {/* Profile Information */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Personal Information</Typography>
          {!editMode ? (
            <Button
              startIcon={<Edit />}
              onClick={() => setEditMode(true)}
            >
              Edit
            </Button>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                startIcon={<Save />}
                variant="contained"
                onClick={handleProfileUpdate}
                disabled={loading}
              >
                {loading ? <CircularProgress size={20} /> : 'Save'}
              </Button>
              <Button
                startIcon={<Cancel />}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </Box>
          )}
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar
            sx={{ width: 80, height: 80, mr: 3 }}
            src={user.profileImage}
          >
            {user.firstName?.[0]}{user.lastName?.[0]}
          </Avatar>
          <Box>
            <Typography variant="h6">
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Account
            </Typography>
            <Button
              startIcon={<PhotoCamera />}
              size="small"
              sx={{ mt: 1 }}
            >
              Change Photo
            </Button>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="First Name"
              value={profileData.firstName}
              onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
              disabled={!editMode}
            />
            
            <TextField
              fullWidth
              label="Last Name"
              value={profileData.lastName}
              onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
              disabled={!editMode}
            />
          </Box>
          
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={profileData.email}
            onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
            disabled={!editMode}
            InputProps={{
              startAdornment: <Email sx={{ color: 'action.active', mr: 1 }} />
            }}
          />
          
          <TextField
            fullWidth
            label="Phone Number"
            value={profileData.phone}
            onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
            disabled={!editMode}
            InputProps={{
              startAdornment: <Phone sx={{ color: 'action.active', mr: 1 }} />
            }}
          />
        </Box>
      </Paper>
      
      {/* Vehicle Information */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">My Vehicles</Typography>
          <Button
            startIcon={<Add />}
            variant="contained"
            onClick={() => setVehicleDialog(true)}
          >
            Add Vehicle
          </Button>
        </Box>
        
        {user.vehicleInfo && user.vehicleInfo.length > 0 ? (
          <List>
            {user.vehicleInfo.map((vehicle, index) => (
              <ListItem key={index} divider>
                <Box sx={{ mr: 2 }}>
                  <DirectionsCar color="primary" />
                </Box>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {vehicle.licensePlate}
                      </Typography>
                      {vehicle.isDefault && (
                        <Chip label="Default" size="small" color="primary" />
                      )}
                    </Box>
                  }
                  secondary={
                    vehicle.make || vehicle.model || vehicle.color
                      ? `${vehicle.year || ''} ${vehicle.make || ''} ${vehicle.model || ''} ${vehicle.color ? `(${vehicle.color})` : ''}`.trim()
                      : 'No additional details'
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    onClick={() => handleRemoveVehicle(vehicle.licensePlate)}
                    disabled={loading}
                  >
                    <Delete />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <DirectionsCar sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
            <Typography variant="body1" color="textSecondary" gutterBottom>
              No vehicles registered
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Add a vehicle to make booking easier
            </Typography>
          </Box>
        )}
      </Paper>
      
      {/* Security */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Security</Typography>
        
        <Card variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Lock sx={{ mr: 2, color: 'action.active' }} />
              <Box>
                <Typography variant="subtitle1">Password</Typography>
                <Typography variant="body2" color="textSecondary">
                  Change your account password
                </Typography>
              </Box>
            </Box>
          </CardContent>
          <CardActions>
            <Button
              startIcon={<Lock />}
              onClick={() => setPasswordDialog(true)}
            >
              Change Password
            </Button>
          </CardActions>
        </Card>
      </Paper>
      
      {/* Add Vehicle Dialog */}
      <Dialog open={vehicleDialog} onClose={() => setVehicleDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Vehicle</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="License Plate"
              value={vehicleData.licensePlate}
              onChange={(e) => setVehicleData(prev => ({ ...prev, licensePlate: e.target.value }))}
              required
            />
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Make"
                value={vehicleData.make}
                onChange={(e) => setVehicleData(prev => ({ ...prev, make: e.target.value }))}
              />
              
              <TextField
                fullWidth
                label="Model"
                value={vehicleData.model}
                onChange={(e) => setVehicleData(prev => ({ ...prev, model: e.target.value }))}
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Color"
                value={vehicleData.color}
                onChange={(e) => setVehicleData(prev => ({ ...prev, color: e.target.value }))}
              />
              
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={vehicleData.year}
                onChange={(e) => setVehicleData(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                inputProps={{ min: 1900, max: new Date().getFullYear() + 1 }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVehicleDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAddVehicle}
            variant="contained"
            disabled={loading || !vehicleData.licensePlate?.trim()}
          >
            {loading ? <CircularProgress size={20} /> : 'Add Vehicle'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Change Password Dialog */}
      <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              type="password"
              label="Current Password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
              error={!!passwordErrors.currentPassword}
              helperText={passwordErrors.currentPassword}
            />
            
            <TextField
              fullWidth
              type="password"
              label="New Password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
              error={!!passwordErrors.newPassword}
              helperText={passwordErrors.newPassword}
            />
            
            <TextField
              fullWidth
              type="password"
              label="Confirm New Password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
              error={!!passwordErrors.confirmPassword}
              helperText={passwordErrors.confirmPassword}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handlePasswordChange}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Change Password'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage;
