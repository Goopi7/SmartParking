import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Schedule,
  LocalParking,
  AccessTime,
  AttachMoney,
  LocationOn,
  DirectionsCar,
  MoreVert,
  Cancel,
  Edit,
  CheckCircle,
  History,
  QrCode2
} from '@mui/icons-material';
import { parkingService } from '../services/parkingService';
import { Booking } from '../types/parking';
import { format, isPast, isFuture, isToday } from 'date-fns';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`bookings-tabpanel-${index}`}
      aria-labelledby={`bookings-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const BookingsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedBookingForMenu, setSelectedBookingForMenu] = useState<Booking | null>(null);
  
  const successMessage = location.state?.successMessage;
  
  useEffect(() => {
    loadBookings();
  }, []);
  
  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.getUserBookings();
      setBookings(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, booking: Booking) => {
    setMenuAnchor(event.currentTarget);
    setSelectedBookingForMenu(booking);
  };
  
  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedBookingForMenu(null);
  };
  
  const handleCancelBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setCancelDialog(true);
    handleMenuClose();
  };
  
  const confirmCancelBooking = async () => {
    if (!selectedBooking) return;
    
    setActionLoading(true);
    try {
      await parkingService.cancelBooking(selectedBooking.id, cancelReason);
      await loadBookings();
      setCancelDialog(false);
      setCancelReason('');
      setSelectedBooking(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleCheckIn = async (booking: Booking) => {
    setActionLoading(true);
    try {
      await parkingService.checkIn(booking.id);
      await loadBookings();
      handleMenuClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to check in');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleCheckOut = async (booking: Booking) => {
    setActionLoading(true);
    try {
      await parkingService.checkOut(booking.id);
      await loadBookings();
      handleMenuClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to check out');
    } finally {
      setActionLoading(false);
    }
  };
  
  const getBookingStatusColor = (status: string): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (status) {
      case 'confirmed': return 'success';
      case 'active': return 'primary';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
      case 'expired': return 'warning';
      default: return 'default';
    }
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const formatDateTime = (date: Date) => {
    const parsedDate = new Date(date);
    if (isToday(parsedDate)) {
      return `Today, ${format(parsedDate, 'h:mm a')}`;
    }
    return format(parsedDate, 'MMM dd, yyyy h:mm a');
  };
  
  const getFilteredBookings = (filterType: string) => {
    const now = new Date();
    
    switch (filterType) {
      case 'upcoming':
        return bookings.filter(booking => 
          (booking.status === 'confirmed' || booking.status === 'active') &&
          isFuture(new Date(booking.bookingDetails.startTime))
        );
      case 'active':
        return bookings.filter(booking => booking.status === 'active');
      case 'completed':
        return bookings.filter(booking => 
          booking.status === 'completed' || 
          (booking.status === 'confirmed' && isPast(new Date(booking.bookingDetails.endTime)))
        );
      case 'cancelled':
        return bookings.filter(booking => booking.status === 'cancelled' || booking.status === 'expired');
      default:
        return bookings;
    }
  };
  
  const canCancel = (booking: Booking): boolean => {
    return booking.status === 'confirmed' && isFuture(new Date(booking.bookingDetails.startTime));
  };
  
  const canCheckIn = (booking: Booking): boolean => {
    const now = new Date();
    const startTime = new Date(booking.bookingDetails.startTime);
    const timeDiff = Math.abs(now.getTime() - startTime.getTime()) / (1000 * 60); // minutes
    return booking.status === 'confirmed' && timeDiff <= 30; // Allow check-in 30 minutes before/after
  };
  
  const canCheckOut = (booking: Booking): boolean => {
    return booking.status === 'active';
  };
  
  const renderBookingCard = (booking: Booking) => (
    <Card key={booking.id} sx={{ mb: 2, position: 'relative' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Booking #{booking.confirmationCode}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
              <LocationOn fontSize="small" color="action" />
              <Typography variant="body2" color="textSecondary">
                Downtown Parking Garage
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={booking.status}
              color={getBookingStatusColor(booking.status)}
              size="small"
            />
            <IconButton
              size="small"
              onClick={(e) => handleMenuOpen(e, booking)}
            >
              <MoreVert />
            </IconButton>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTime fontSize="small" color="action" />
            <Typography variant="body2">
              {formatDateTime(booking.bookingDetails.startTime)} - {formatDateTime(booking.bookingDetails.endTime)}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <DirectionsCar fontSize="small" color="action" />
            <Typography variant="body2">
              {booking.vehicleInfo.licensePlate}
              {booking.vehicleInfo.make && ` • ${booking.vehicleInfo.make} ${booking.vehicleInfo.model}`}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AttachMoney fontSize="small" color="action" />
            <Typography variant="body2" fontWeight="medium">
              {formatPrice(booking.pricing.totalAmount)}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • {booking.payment.status}
            </Typography>
          </Box>
        </Box>
        
        {booking.notes && (
          <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="textSecondary">
              <strong>Notes:</strong> {booking.notes}
            </Typography>
          </Box>
        )}
      </CardContent>
      
      <CardActions sx={{ justifyContent: 'space-between' }}>
        <Box>
          {booking.qrCode && (
            <Button
              size="small"
              startIcon={<QrCode2 />}
              onClick={() => {/* Show QR code */}}
            >
              QR Code
            </Button>
          )}
        </Box>
        
        <Box>
          {canCheckIn(booking) && (
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={() => handleCheckIn(booking)}
              disabled={actionLoading}
            >
              Check In
            </Button>
          )}
          
          {canCheckOut(booking) && (
            <Button
              size="small"
              variant="contained"
              color="primary"
              onClick={() => handleCheckOut(booking)}
              disabled={actionLoading}
              sx={{ ml: 1 }}
            >
              Check Out
            </Button>
          )}
        </Box>
      </CardActions>
    </Card>
  );
  
  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your bookings...
        </Typography>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Schedule fontSize="large" color="primary" />
        My Bookings
      </Typography>
      
      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`All (${bookings.length})`} />
          <Tab label={`Upcoming (${getFilteredBookings('upcoming').length})`} />
          <Tab label={`Active (${getFilteredBookings('active').length})`} />
          <Tab label={`Completed (${getFilteredBookings('completed').length})`} />
          <Tab label={`Cancelled (${getFilteredBookings('cancelled').length})`} />
        </Tabs>
      </Box>
      
      <TabPanel value={tabValue} index={0}>
        {bookings.length > 0 ? (
          bookings.map(renderBookingCard)
        ) : (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <LocalParking sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No bookings found
            </Typography>
            <Typography variant="body1" color="textSecondary" gutterBottom>
              Start by booking your first parking spot
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/search')}
              sx={{ mt: 2 }}
            >
              Find Parking
            </Button>
          </Box>
        )}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        {getFilteredBookings('upcoming').map(renderBookingCard)}
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        {getFilteredBookings('active').map(renderBookingCard)}
      </TabPanel>
      
      <TabPanel value={tabValue} index={3}>
        {getFilteredBookings('completed').map(renderBookingCard)}
      </TabPanel>
      
      <TabPanel value={tabValue} index={4}>
        {getFilteredBookings('cancelled').map(renderBookingCard)}
      </TabPanel>
      
      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        {selectedBookingForMenu && canCancel(selectedBookingForMenu) && (
          <MenuItem onClick={() => handleCancelBooking(selectedBookingForMenu)}>
            <Cancel fontSize="small" sx={{ mr: 1 }} />
            Cancel Booking
          </MenuItem>
        )}
        
        {selectedBookingForMenu && canCheckIn(selectedBookingForMenu) && (
          <MenuItem onClick={() => handleCheckIn(selectedBookingForMenu)}>
            <CheckCircle fontSize="small" sx={{ mr: 1 }} />
            Check In
          </MenuItem>
        )}
        
        {selectedBookingForMenu && canCheckOut(selectedBookingForMenu) && (
          <MenuItem onClick={() => handleCheckOut(selectedBookingForMenu)}>
            <History fontSize="small" sx={{ mr: 1 }} />
            Check Out
          </MenuItem>
        )}
        
        <MenuItem onClick={handleMenuClose}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>
      </Menu>
      
      {/* Cancel Dialog */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancel Booking</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Are you sure you want to cancel this booking?
          </Typography>
          
          {selectedBooking && (
            <Box sx={{ my: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2">
                Booking #{selectedBooking.confirmationCode}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {formatDateTime(selectedBooking.bookingDetails.startTime)} - {formatDateTime(selectedBooking.bookingDetails.endTime)}
              </Typography>
              <Typography variant="body2">
                Total: {formatPrice(selectedBooking.pricing.totalAmount)}
              </Typography>
            </Box>
          )}
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Reason for cancellation (optional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)}>
            Keep Booking
          </Button>
          <Button
            onClick={confirmCancelBooking}
            color="error"
            variant="contained"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Cancel Booking'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BookingsPage;
