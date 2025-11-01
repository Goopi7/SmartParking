import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Paper,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  IconButton
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  LocalParking,
  Schedule,
  Payment,
  Search,
  History,
  Person,
  DirectionsCar,
  AccessTime,
  AttachMoney,
  NavigateNext,
  Add
} from '@mui/icons-material';
import { parkingService } from '../services/parkingService';
import { Booking } from '../types/parking';
import { useAuth } from '../contexts/AuthContext';
import { format, isPast, isFuture, isToday } from 'date-fns';

interface DashboardStats {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  totalSpent: number;
  upcomingBookings: Booking[];
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    loadDashboardData();
  }, []);
  
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.getBookingStats();
      setStats(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };
  
  const getBookingStatusColor = (booking: Booking): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (booking.status) {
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
    return format(parsedDate, 'MMM dd, h:mm a');
  };
  
  const quickActions = [
    {
      title: 'Find Parking',
      description: 'Search for available parking spots',
      icon: <Search fontSize="large" />,
      action: () => navigate('/search'),
      color: 'primary' as const
    },
    {
      title: 'My Bookings',
      description: 'View and manage your reservations',
      icon: <Schedule fontSize="large" />,
      action: () => navigate('/bookings'),
      color: 'secondary' as const
    },
    {
      title: 'Profile',
      description: 'Update your account settings',
      icon: <Person fontSize="large" />,
      action: () => navigate('/profile'),
      color: 'info' as const
    }
  ];
  
  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your dashboard...
        </Typography>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="error">
          {error}
        </Alert>
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Button onClick={loadDashboardData} variant="contained">
            Try Again
          </Button>
        </Box>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DashboardIcon fontSize="large" color="primary" />
          Welcome back, {user?.firstName}!
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Here's your parking activity overview
        </Typography>
      </Box>
      
      {/* Stats Cards */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <LocalParking fontSize="large" color="primary" sx={{ mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="primary">
              {stats?.totalBookings || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Bookings
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <DirectionsCar fontSize="large" color="success" sx={{ mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="success.main">
              {stats?.activeBookings || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Active Bookings
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <History fontSize="large" color="info" sx={{ mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="info.main">
              {stats?.completedBookings || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Completed
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <AttachMoney fontSize="large" color="warning" sx={{ mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="warning.main">
              {formatPrice(stats?.totalSpent || 0)}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Spent
            </Typography>
          </CardContent>
        </Card>
      </Box>
      
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        {/* Left Column */}
        <Box sx={{ flex: 1 }}>
          {/* Quick Actions */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {quickActions.map((action, index) => (
                <Card 
                  key={index} 
                  sx={{ 
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4
                    }
                  }}
                  onClick={action.action}
                >
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ color: `${action.color}.main` }}>
                      {action.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6">
                        {action.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {action.description}
                      </Typography>
                    </Box>
                    <NavigateNext color="action" />
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Paper>
        </Box>
        
        {/* Right Column */}
        <Box sx={{ width: { xs: '100%', md: '400px' } }}>
          {/* Upcoming Bookings */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">
                Upcoming Bookings
              </Typography>
              <Button
                size="small"
                onClick={() => navigate('/bookings')}
                endIcon={<NavigateNext />}
              >
                View All
              </Button>
            </Box>
            
            {stats?.upcomingBookings && stats.upcomingBookings.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {stats.upcomingBookings.slice(0, 3).map((booking) => (
                  <Card key={booking.id} variant="outlined">
                    <CardContent sx={{ pb: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight="medium" noWrap>
                          Booking #{booking.confirmationCode}
                        </Typography>
                        <Chip
                          label={booking.status}
                          color={getBookingStatusColor(booking)}
                          size="small"
                        />
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <AccessTime fontSize="small" color="action" />
                        <Typography variant="body2" color="textSecondary">
                          {formatDateTime(booking.bookingDetails.startTime)}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                        <AttachMoney fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight="medium">
                          {formatPrice(booking.pricing.totalAmount)}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" color="textSecondary" noWrap>
                        {booking.vehicleInfo.licensePlate}
                      </Typography>
                    </CardContent>
                    
                    <CardActions sx={{ pt: 0, justifyContent: 'space-between' }}>
                      <Button 
                        size="small" 
                        onClick={() => navigate('/bookings')}
                      >
                        View Details
                      </Button>
                      {booking.status === 'confirmed' && (
                        <Button 
                          size="small" 
                          color="primary"
                          variant="contained"
                          onClick={() => navigate('/bookings')}
                        >
                          Check In
                        </Button>
                      )}
                    </CardActions>
                  </Card>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <LocalParking sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                <Typography variant="body1" color="textSecondary" gutterBottom>
                  No upcoming bookings
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => navigate('/search')}
                  size="small"
                >
                  Book Parking
                </Button>
              </Box>
            )}
          </Paper>
        </Box>
      </Box>
    </Container>
  );
};

export default DashboardPage;
