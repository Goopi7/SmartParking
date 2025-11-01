import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Paper,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  FormControl,
  FormLabel,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import {
  LocalParking,
  Add,
  Edit,
  Delete,
  MoreVert,
  Visibility,
  LocationOn,
  AttachMoney
} from '@mui/icons-material';
import { parkingService } from '../../services/parkingService';
import { ParkingLot } from '../../types/parking';
import { format } from 'date-fns';

const ParkingLotsManagementPage: React.FC = () => {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  
  // Dialog states
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedParkingLot, setSelectedParkingLot] = useState<ParkingLot | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Menu state
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuParkingLot, setMenuParkingLot] = useState<ParkingLot | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA',
      coordinates: {
        latitude: 0,
        longitude: 0
      }
    },
    capacity: {
      total: 100,
      available: 100,
      reserved: 0
    },
    pricing: {
      hourly: 5,
      daily: 25,
      monthly: 150,
      currency: 'USD'
    },
    features: [] as string[],
    operatingHours: {
      monday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      tuesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      wednesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      thursday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      friday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      saturday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false },
      sunday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false }
    }
  });
  
  const availableFeatures = [
    'covered', 'security', 'ev-charging', 'handicap-accessible', '24/7', 'valet', 'wash'
  ];
  
  useEffect(() => {
    loadParkingLots();
  }, [page, rowsPerPage]);
  
  const loadParkingLots = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.admin.getAllParkingLots(page + 1, rowsPerPage);
      setParkingLots(response.data.parkingLots);
      setTotal(response.data.total);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load parking lots');
    } finally {
      setLoading(false);
    }
  };
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, parkingLot: ParkingLot) => {
    setMenuAnchor(event.currentTarget);
    setMenuParkingLot(parkingLot);
  };
  
  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuParkingLot(null);
  };
  
  const handleCreate = async () => {
    setActionLoading(true);
    setError(null);
    
    try {
      await parkingService.admin.createParkingLot(formData);
      setSuccess('Parking lot created successfully');
      setCreateDialog(false);
      resetForm();
      await loadParkingLots();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create parking lot');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleEdit = async () => {
    if (!selectedParkingLot) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await parkingService.admin.updateParkingLot(selectedParkingLot.id, formData);
      setSuccess('Parking lot updated successfully');
      setEditDialog(false);
      setSelectedParkingLot(null);
      resetForm();
      await loadParkingLots();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update parking lot');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleDelete = async () => {
    if (!selectedParkingLot) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await parkingService.admin.deleteParkingLot(selectedParkingLot.id);
      setSuccess('Parking lot deleted successfully');
      setDeleteDialog(false);
      setSelectedParkingLot(null);
      await loadParkingLots();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete parking lot');
    } finally {
      setActionLoading(false);
    }
  };
  
  const openCreateDialog = () => {
    resetForm();
    setCreateDialog(true);
  };
  
  const openEditDialog = (parkingLot: ParkingLot) => {
    setSelectedParkingLot(parkingLot);
    setFormData({
      name: parkingLot.name,
      description: parkingLot.description,
      address: parkingLot.address,
      capacity: parkingLot.capacity,
      pricing: parkingLot.pricing,
      features: parkingLot.features,
      operatingHours: {
        monday: parkingLot.operatingHours.monday || { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        tuesday: parkingLot.operatingHours.tuesday || { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        wednesday: parkingLot.operatingHours.wednesday || { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        thursday: parkingLot.operatingHours.thursday || { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        friday: parkingLot.operatingHours.friday || { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        saturday: parkingLot.operatingHours.saturday || { open: '09:00', close: '18:00', is24Hours: false, isClosed: false },
        sunday: parkingLot.operatingHours.sunday || { open: '09:00', close: '18:00', is24Hours: false, isClosed: false }
      }
    });
    setEditDialog(true);
    handleMenuClose();
  };
  
  const openDeleteDialog = (parkingLot: ParkingLot) => {
    setSelectedParkingLot(parkingLot);
    setDeleteDialog(true);
    handleMenuClose();
  };
  
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'USA',
        coordinates: {
          latitude: 0,
          longitude: 0
        }
      },
      capacity: {
        total: 100,
        available: 100,
        reserved: 0
      },
      pricing: {
        hourly: 5,
        daily: 25,
        monthly: 150,
        currency: 'USD'
      },
      features: [],
      operatingHours: {
        monday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        tuesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        wednesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        thursday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        friday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
        saturday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false },
        sunday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false }
      }
    });
  };
  
  const handleFeatureToggle = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const renderForm = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
      <TextField
        fullWidth
        label="Name"
        value={formData.name}
        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
        required
      />
      
      <TextField
        fullWidth
        multiline
        rows={3}
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
      />
      
      {/* Address */}
      <Box>
        <Typography variant="h6" gutterBottom>Address</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            label="Street Address"
            value={formData.address.street}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              address: { ...prev.address, street: e.target.value }
            }))}
            required
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="City"
              value={formData.address.city}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                address: { ...prev.address, city: e.target.value }
              }))}
              required
            />
            <TextField
              fullWidth
              label="State"
              value={formData.address.state}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                address: { ...prev.address, state: e.target.value }
              }))}
              required
            />
            <TextField
              fullWidth
              label="ZIP Code"
              value={formData.address.zipCode}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                address: { ...prev.address, zipCode: e.target.value }
              }))}
              required
            />
          </Box>
        </Box>
      </Box>
      
      {/* Capacity & Pricing */}
      <Box>
        <Typography variant="h6" gutterBottom>Capacity & Pricing</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            sx={{ flex: 1, minWidth: 120 }}
            type="number"
            label="Total Spots"
            value={formData.capacity.total}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              capacity: { ...prev.capacity, total: parseInt(e.target.value) || 0 }
            }))}
            required
          />
          <TextField
            sx={{ flex: 1, minWidth: 120 }}
            type="number"
            label="Hourly Rate ($)"
            value={formData.pricing.hourly}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              pricing: { ...prev.pricing, hourly: parseFloat(e.target.value) || 0 }
            }))}
            required
          />
          <TextField
            sx={{ flex: 1, minWidth: 120 }}
            type="number"
            label="Daily Rate ($)"
            value={formData.pricing.daily}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              pricing: { ...prev.pricing, daily: parseFloat(e.target.value) || 0 }
            }))}
            required
          />
          <TextField
            sx={{ flex: 1, minWidth: 120 }}
            type="number"
            label="Monthly Rate ($)"
            value={formData.pricing.monthly}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              pricing: { ...prev.pricing, monthly: parseFloat(e.target.value) || 0 }
            }))}
            required
          />
        </Box>
      </Box>
      
      {/* Features */}
      <Box>
        <FormControl component="fieldset">
          <FormLabel component="legend">Features</FormLabel>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
            {availableFeatures.map(feature => (
              <FormControlLabel
                key={feature}
                control={
                  <Checkbox
                    checked={formData.features.includes(feature)}
                    onChange={() => handleFeatureToggle(feature)}
                  />
                }
                label={feature.replace('-', ' ')}
              />
            ))}
          </Box>
        </FormControl>
      </Box>
    </Box>
  );
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocalParking fontSize="large" color="primary" />
          Manage Parking Lots
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreateDialog}
          size="large"
        >
          Add Parking Lot
        </Button>
      </Box>
      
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
      
      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Capacity</TableCell>
                <TableCell>Pricing</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : parkingLots.length > 0 ? (
                parkingLots.map((parkingLot) => (
                  <TableRow key={parkingLot.id} hover>
                    <TableCell>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {parkingLot.name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" noWrap>
                        {parkingLot.description}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <LocationOn fontSize="small" color="action" />
                        <Typography variant="body2">
                          {parkingLot.address.city}, {parkingLot.address.state}
                        </Typography>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {parkingLot.capacity.available || 0} / {parkingLot.capacity.total}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Available / Total
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AttachMoney fontSize="small" color="action" />
                        <Typography variant="body2">
                          {formatPrice(parkingLot.pricing.hourly)}/hr
                        </Typography>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Chip
                        label={parkingLot.status}
                        color={parkingLot.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(parkingLot.createdAt), 'MMM dd, yyyy')}
                      </Typography>
                    </TableCell>
                    
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, parkingLot)}
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 8 }}>
                    <LocalParking sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      No parking lots found
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Create your first parking lot to get started
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
        />
      </Paper>
      
      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => openEditDialog(menuParkingLot!)}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => console.log('View details')}>
          <Visibility fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={() => openDeleteDialog(menuParkingLot!)}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
      
      {/* Create Dialog */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Parking Lot</DialogTitle>
        <DialogContent>
          {renderForm()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            variant="contained"
            disabled={actionLoading || !formData.name.trim()}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Parking Lot</DialogTitle>
        <DialogContent>
          {renderForm()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleEdit}
            variant="contained"
            disabled={actionLoading || !formData.name.trim()}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Delete Parking Lot</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Are you sure you want to delete this parking lot? This action cannot be undone.
          </Typography>
          
          {selectedParkingLot && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle1" fontWeight="medium">
                {selectedParkingLot.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {selectedParkingLot.address.street}, {selectedParkingLot.address.city}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ParkingLotsManagementPage;
