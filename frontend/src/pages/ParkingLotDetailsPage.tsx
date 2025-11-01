import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Rating,
  Divider,
  Paper,
  Alert,
  CircularProgress,
  ImageList,
  ImageListItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  LocationOn,
  AccessTime,
  AttachMoney,
  Star,
  LocalParking,
  Security,
  EvStation,
  Accessible,
  WbSunny,
  Phone,
  Email,
  DirectionsCar,
  ArrowBack,
  Directions
} from '@mui/icons-material';
import { parkingService } from '../services/parkingService';
import { ParkingLot } from '../types/parking';
import { useAuth } from '../contexts/AuthContext';
import ParkingMap from '../components/maps/ParkingMap';

const ParkingLotDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [parkingLot, setParkingLot] = useState<ParkingLot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  
  useEffect(() => {
    if (id) {
      loadParkingLotDetails();
    }
  }, [id]);
  
  const loadParkingLotDetails = async () => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.getParkingLotById(id);
      setParkingLot(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load parking lot details');
    } finally {
      setLoading(false);
    }
  };
  
  const handleBookNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/book/${id}`);
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case 'covered': return <WbSunny />;
      case 'security': return <Security />;
      case 'ev-charging': return <EvStation />;
      case 'handicap-accessible': return <Accessible />;
      case '24/7': return <AccessTime />;
      default: return <LocalParking />;
    }
  };
  
  const getOperatingHoursText = (hours: any) => {
    if (hours.is24Hours) return '24/7';
    if (hours.isClosed) return 'Closed';
    return `${hours.open} - ${hours.close}`;
  };
  
  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading parking lot details...
        </Typography>
      </Container>
    );
  }
  
  if (error || !parkingLot) {
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="error">
          {error || 'Parking lot not found'}
        </Alert>
        <Box sx={{ mt: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/search')}
          >
            Back to Search
          </Button>
        </Box>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(-1)}
          sx={{ mb: 2 }}
        >
          Back
        </Button>
        
        <Typography variant="h3" gutterBottom>
          {parkingLot.name}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LocationOn color="action" sx={{ mr: 0.5 }} />
            <Typography variant="body1" color="textSecondary">
              {parkingLot.address.street}, {parkingLot.address.city}, {parkingLot.address.state} {parkingLot.address.zipCode}
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Rating value={parkingLot.rating.average} precision={0.1} readOnly />
            <Typography variant="body2" sx={{ ml: 1 }}>
              {parkingLot.rating.average.toFixed(1)} ({parkingLot.rating.count} reviews)
            </Typography>
          </Box>
          
          <Typography variant="h5" color="primary" fontWeight="bold">
            {formatPrice(parkingLot.pricing.hourly)}/hour
          </Typography>
          
          <Chip
            label={parkingLot.status}
            color={parkingLot.status === 'active' ? 'success' : 'default'}
            variant="outlined"
          />
          
          <Button
            variant="outlined"
            startIcon={<Directions />}
            onClick={() => {
              const url = `https://www.google.com/maps/dir/?api=1&destination=${parkingLot.address.coordinates.latitude},${parkingLot.address.coordinates.longitude}&destination_place_id=${encodeURIComponent(parkingLot.name)}`;
              window.open(url, '_blank');
            }}
          >
            Get Directions
          </Button>
        </Box>
      </Box>
      
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        {/* Left Column */}
        <Box sx={{ flex: 1 }}>
          {/* Images */}
          <Paper elevation={2} sx={{ mb: 3 }}>
            <CardMedia
              component="img"
              height="400"
              image={parkingLot.images[selectedImage] || '/api/placeholder/600/400'}
              alt={parkingLot.name}
            />
            
            {parkingLot.images.length > 1 && (
              <Box sx={{ p: 2 }}>
                <ImageList cols={4} rowHeight={80}>
                  {parkingLot.images.map((image, index) => (
                    <ImageListItem
                      key={index}
                      sx={{
                        cursor: 'pointer',
                        border: selectedImage === index ? 2 : 0,
                        borderColor: 'primary.main',
                        borderRadius: 1
                      }}
                      onClick={() => setSelectedImage(index)}
                    >
                      <img
                        src={image || '/api/placeholder/80/80'}
                        alt={`View ${index + 1}`}
                        style={{ borderRadius: 4 }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              </Box>
            )}
          </Paper>
          
          {/* Description */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              About This Parking Lot
            </Typography>
            <Typography variant="body1" paragraph>
              {parkingLot.description}
            </Typography>
          </Paper>
          
          {/* Features */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              Features & Amenities
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {parkingLot.features.map(feature => (
                <Chip
                  key={feature}
                  icon={getFeatureIcon(feature)}
                  label={feature.replace('-', ' ')}
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              ))}
            </Box>
          </Paper>
          
          {/* Location Map */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              Location
            </Typography>
            <Box sx={{ height: '400px', borderRadius: 1, overflow: 'hidden' }}>
              <ParkingMap
                center={{
                  lat: parkingLot.address.coordinates.latitude,
                  lng: parkingLot.address.coordinates.longitude
                }}
                zoom={15}
                parkingLots={[parkingLot]}
                selectedLot={parkingLot}
                height="100%"
                showDirections={true}
              />
            </Box>
          </Paper>
          
          {/* Operating Hours */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Operating Hours
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Day</TableCell>
                    <TableCell>Hours</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(parkingLot.operatingHours).map(([day, hours]) => (
                    <TableRow key={day}>
                      <TableCell sx={{ textTransform: 'capitalize', fontWeight: 'medium' }}>
                        {day}
                      </TableCell>
                      <TableCell>
                        {getOperatingHoursText(hours)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
        
        {/* Right Column */}
        <Box sx={{ width: { xs: '100%', md: '350px' } }}>
          {/* Booking Card */}
          <Paper elevation={3} sx={{ p: 3, mb: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h5" gutterBottom>
              Reserve Your Spot
            </Typography>
            
            {/* Availability */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Current Availability
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DirectionsCar color="primary" />
                <Typography variant="h6">
                  {parkingLot.capacity.available} of {parkingLot.capacity.total} spots available
                </Typography>
              </Box>
              {parkingLot.capacity.available === 0 && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  Currently full, but spots may become available
                </Alert>
              )}
            </Box>
            
            {/* Pricing */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Pricing
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Hourly Rate:</Typography>
                  <Typography fontWeight="bold">
                    {formatPrice(parkingLot.pricing.hourly)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Daily Rate:</Typography>
                  <Typography fontWeight="bold">
                    {formatPrice(parkingLot.pricing.daily)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Monthly Rate:</Typography>
                  <Typography fontWeight="bold">
                    {formatPrice(parkingLot.pricing.monthly)}
                  </Typography>
                </Box>
              </Box>
            </Box>
            
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleBookNow}
              sx={{ mb: 2, py: 1.5 }}
            >
              {user ? 'Book Now' : 'Login to Book'}
            </Button>
            
            {!user && (
              <Typography variant="caption" color="textSecondary" textAlign="center" display="block">
                You need to login to make a reservation
              </Typography>
            )}
          </Paper>
          
          {/* Owner Info */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email color="action" />
                <Typography variant="body2">
                  {parkingLot.owner.email}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone color="action" />
                <Typography variant="body2">
                  {parkingLot.owner.phone}
                </Typography>
              </Box>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="body2" color="textSecondary">
              Managed by {parkingLot.owner.name}
            </Typography>
          </Paper>
        </Box>
      </Box>
    </Container>
  );
};

export default ParkingLotDetailsPage;
