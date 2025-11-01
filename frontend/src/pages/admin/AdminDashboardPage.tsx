import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Paper,
  Alert,
  CircularProgress,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People,
  LocalParking,
  Schedule,
  AttachMoney,
  TrendingUp,
  Settings,
  Add,
  Visibility
} from '@mui/icons-material';
import { parkingService } from '../../services/parkingService';
import { Booking } from '../../types/parking';
import { format } from 'date-fns';

interface AdminDashboardStats {
  totalUsers: number;
  totalParkingLots: number;
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
  recentBookings: Booking[];
}

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    loadDashboardStats();
  }, []);
  
  const loadDashboardStats = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.admin.getDashboardStats();
      setStats(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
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
  
  const quickActions = [
    {
      title: 'Manage Parking Lots',
      description: 'Add, edit, or remove parking lots',
      icon: <LocalParking fontSize="large" />,
      action: () => navigate('/admin/parking-lots'),
      color: 'primary' as const
    },
    {
      title: 'View All Bookings',
      description: 'Monitor and manage all bookings',
      icon: <Schedule fontSize="large" />,
      action: () => navigate('/admin/bookings'),
      color: 'secondary' as const
    },
    {
      title: 'User Management',
      description: 'Manage user accounts and permissions',
      icon: <People fontSize="large" />,
      action: () => navigate('/admin/users'),
      color: 'info' as const
    },
    {
      title: 'System Settings',
      description: 'Configure system-wide settings',
      icon: <Settings fontSize="large" />,
      action: () => navigate('/admin/settings'),
      color: 'warning' as const
    }
  ];
  
  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading admin dashboard...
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
          <Button onClick={loadDashboardStats} variant="contained">
            Try Again
          </Button>
        </Box>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DashboardIcon fontSize="large" color="primary" />
          Admin Dashboard
        </Typography>
        <Typography variant="h6" color="textSecondary">
          System overview and management
        </Typography>
      </Box>
      
      {/* Stats Cards */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
        <Card sx={{ flex: 1, minWidth: 250 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <People fontSize="large" color="primary" sx={{ mb: 1 }} />
            <Typography variant="h3" fontWeight="bold" color="primary">
              {stats?.totalUsers?.toLocaleString() || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Users
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 250 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <LocalParking fontSize="large" color="secondary" sx={{ mb: 1 }} />
            <Typography variant="h3" fontWeight="bold" color="secondary.main">
              {stats?.totalParkingLots || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Parking Lots
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 250 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Schedule fontSize="large" color="info" sx={{ mb: 1 }} />
            <Typography variant="h3" fontWeight="bold" color="info.main">
              {stats?.totalBookings?.toLocaleString() || 0}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Bookings
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 250 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <AttachMoney fontSize="large" color="success" sx={{ mb: 1 }} />
            <Typography variant="h3" fontWeight="bold" color="success.main">
              {formatPrice(stats?.totalRevenue || 0)}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Revenue
            </Typography>
          </CardContent>
        </Card>
      </Box>
      
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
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
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Paper>
          
          {/* Active Bookings Summary */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">
                Active Bookings
              </Typography>
              <Chip
                label={stats?.activeBookings || 0}
                color="primary"
                size="medium"
              />
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <TrendingUp color="success" />
              <Typography variant="body1" color="success.main">
                System operating normally
              </Typography>
            </Box>
            
            <Button
              variant="outlined"
              startIcon={<Visibility />}
              onClick={() => navigate('/admin/bookings')}
              fullWidth
            >
              View All Bookings
            </Button>
          </Paper>
        </Box>
        
        {/* Right Column */}
        <Box sx={{ width: { xs: '100%', lg: '500px' } }}>
          {/* Recent Bookings */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Recent Bookings
            </Typography>
            
            {stats?.recentBookings && stats.recentBookings.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentBookings.slice(0, 10).map((booking) => (
                      <TableRow 
                        key={booking.id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/admin/bookings/${booking.id}`)}
                      >
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            #{booking.confirmationCode}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {format(new Date(booking.createdAt), 'MMM dd, HH:mm')}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {formatPrice(booking.pricing.totalAmount)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={booking.status}
                            color={getBookingStatusColor(booking.status)}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Schedule sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                <Typography variant="body1" color="textSecondary">
                  No recent bookings
                </Typography>
              </Box>
            )}
            
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Button
                variant="text"
                onClick={() => navigate('/admin/bookings')}
              >
                View All Bookings
              </Button>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Container>
  );
};

export default AdminDashboardPage;
