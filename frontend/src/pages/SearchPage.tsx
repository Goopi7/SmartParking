import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Chip,
  Rating,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  FormControlLabel,
  Checkbox,
  Paper,
  Alert,
  CircularProgress,
  Pagination,
  ToggleButton,
  ToggleButtonGroup,
  Grid
} from '@mui/material';
import {
  Search,
  LocationOn,
  AccessTime,
  AttachMoney,
  FilterList,
  Star,
  LocalParking,
  Security,
  EvStation,
  Accessible,
  WbSunny,
  ViewList,
  Map as MapIcon
} from '@mui/icons-material';
import { DatePicker, TimePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { parkingService } from '../services/parkingService';
import { ParkingLot, SearchFilters } from '../types/parking';
import { format, addHours } from 'date-fns';
import ParkingMap from '../components/maps/ParkingMap';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [filters, setFilters] = useState<SearchFilters>({
    location: {
      address: searchParams.get('location') || '',
      radius: 5
    },
    dateTime: {
      startDate: new Date(),
      startTime: '09:00',
      duration: 2
    },
    priceRange: {
      min: 0,
      max: 50
    },
    features: [],
    sortBy: 'distance',
    sortOrder: 'asc'
  });
  
  const [results, setResults] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedLot, setSelectedLot] = useState<ParkingLot | undefined>(undefined);
  
  const availableFeatures = [
    { value: 'covered', label: 'Covered Parking', icon: <WbSunny /> },
    { value: 'security', label: 'Security Camera', icon: <Security /> },
    { value: 'ev-charging', label: 'EV Charging', icon: <EvStation /> },
    { value: 'handicap-accessible', label: 'Handicap Accessible', icon: <Accessible /> },
    { value: '24/7', label: '24/7 Access', icon: <AccessTime /> }
  ];
  
  useEffect(() => {
    // Load initial search if location is provided in URL
    const location = searchParams.get('location');
    if (location && location !== filters.location?.address) {
      setFilters(prev => ({
        ...prev,
        location: { ...prev.location, address: location }
      }));
      handleSearch();
    }
  }, [searchParams]);
  
  const handleSearch = async (newPage: number = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.searchParkingLots(filters, newPage, 10);
      setResults(response.data.parkingLots);
      setTotalPages(Math.ceil(response.data.total / 10));
      setPage(newPage);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to search parking lots');
    } finally {
      setLoading(false);
    }
  };
  
  const handleFilterChange = (field: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const handleFeatureToggle = (feature: string) => {
    setFilters(prev => ({
      ...prev,
      features: prev.features?.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...(prev.features || []), feature]
    }));
  };
  
  const handleParkingLotClick = (parkingLot: ParkingLot) => {
    navigate(`/parking-lots/${parkingLot.id}`);
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const calculateEndTime = () => {
    const startDateTime = new Date(filters.dateTime.startDate);
    const [hours, minutes] = filters.dateTime.startTime.split(':').map(Number);
    startDateTime.setHours(hours, minutes, 0, 0);
    return addHours(startDateTime, filters.dateTime.duration);
  };

  const getMapCenter = () => {
    if (results.length === 0) {
      // Default to NYC if no results
      return { lat: 40.7589, lng: -73.9851 };
    }
    
    // Calculate center of all parking lots
    const totalLat = results.reduce((sum, lot) => sum + lot.address.coordinates.latitude, 0);
    const totalLng = results.reduce((sum, lot) => sum + lot.address.coordinates.longitude, 0);
    
    return {
      lat: totalLat / results.length,
      lng: totalLng / results.length
    };
  };
  
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Search Header */}
        <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Search color="primary" />
            Find Parking
          </Typography>
          
          {/* Quick Search Form */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
            <TextField
              label="Location"
              placeholder="Enter address or landmark"
              value={filters.location?.address || ''}
              onChange={(e) => handleFilterChange('location', { ...filters.location, address: e.target.value })}
              sx={{ minWidth: 200, flex: 1 }}
              InputProps={{
                startAdornment: <LocationOn sx={{ color: 'action.active', mr: 1 }} />
              }}
            />
            
            <DatePicker
              label="Date"
              value={filters.dateTime.startDate}
              onChange={(date) => handleFilterChange('dateTime', { ...filters.dateTime, startDate: date || new Date() })}
              sx={{ minWidth: 150 }}
            />
            
            <TimePicker
              label="Time"
              value={new Date(`2000-01-01T${filters.dateTime.startTime}:00`)}
              onChange={(time) => {
                if (time) {
                  const timeStr = format(time, 'HH:mm');
                  handleFilterChange('dateTime', { ...filters.dateTime, startTime: timeStr });
                }
              }}
              sx={{ minWidth: 120 }}
            />
            
            <TextField
              label="Duration (hours)"
              type="number"
              value={filters.dateTime.duration}
              onChange={(e) => handleFilterChange('dateTime', { ...filters.dateTime, duration: parseInt(e.target.value) || 1 })}
              sx={{ minWidth: 120 }}
              inputProps={{ min: 1, max: 24 }}
            />
            
            <Button
              variant="contained"
              size="large"
              onClick={() => handleSearch(1)}
              disabled={loading}
              sx={{ px: 4 }}
            >
              {loading ? <CircularProgress size={20} /> : 'Search'}
            </Button>
            
            <Button
              variant="outlined"
              onClick={() => setShowFilters(!showFilters)}
              startIcon={<FilterList />}
            >
              Filters
            </Button>
          </Box>
          
          {/* Advanced Filters */}
          {showFilters && (
            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="h6" gutterBottom>Advanced Filters</Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {/* Price Range */}
                <Box sx={{ minWidth: 200 }}>
                  <Typography gutterBottom>Price Range (per hour)</Typography>
                  <Slider
                    value={[filters.priceRange?.min || 0, filters.priceRange?.max || 50]}
                    onChange={(_, values) => {
                      const [min, max] = values as number[];
                      handleFilterChange('priceRange', { min, max });
                    }}
                    valueLabelDisplay="auto"
                    min={0}
                    max={50}
                    step={1}
                  />
                </Box>
                
                {/* Sort Options */}
                <FormControl sx={{ minWidth: 150 }}>
                  <InputLabel>Sort By</InputLabel>
                  <Select
                    value={filters.sortBy || 'distance'}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <MenuItem value="distance">Distance</MenuItem>
                    <MenuItem value="price">Price</MenuItem>
                    <MenuItem value="rating">Rating</MenuItem>
                    <MenuItem value="availability">Availability</MenuItem>
                  </Select>
                </FormControl>
                
                {/* Features */}
                <Box sx={{ flex: 1 }}>
                  <Typography gutterBottom>Features</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {availableFeatures.map(feature => (
                      <FormControlLabel
                        key={feature.value}
                        control={
                          <Checkbox
                            checked={filters.features?.includes(feature.value) || false}
                            onChange={() => handleFeatureToggle(feature.value)}
                          />
                        }
                        label={feature.label}
                      />
                    ))}
                  </Box>
                </Box>
              </Box>
            </Box>
          )}
        </Paper>
        
        {/* Search Results */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {results.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Found {results.length} parking lots
            </Typography>
            
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, newMode) => newMode && setViewMode(newMode)}
              size="small"
            >
              <ToggleButton value="list" aria-label="list view">
                <ViewList sx={{ mr: 1 }} />
                List
              </ToggleButton>
              <ToggleButton value="map" aria-label="map view">
                <MapIcon sx={{ mr: 1 }} />
                Map
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        )}
        
        {/* Results Content */}
        {viewMode === 'map' ? (
          <Box sx={{ height: '600px', mb: 4 }}>
            <ParkingMap
              center={getMapCenter()}
              zoom={results.length === 1 ? 15 : 12}
              parkingLots={results}
              selectedLot={selectedLot}
              onLotSelect={(lot) => {
                setSelectedLot(lot);
                // Optionally scroll to details or show side panel
              }}
              height="100%"
            />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {results.map((parkingLot) => (
              <Card 
                key={parkingLot.id} 
                sx={{ 
                  width: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(33.333% - 16px)' },
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  }
                }}
                onClick={() => handleParkingLotClick(parkingLot)}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={parkingLot.images[0] || '/api/placeholder/300/200'}
                  alt={parkingLot.name}
                />
                
                <CardContent>
                  <Typography variant="h6" gutterBottom noWrap>
                    {parkingLot.name}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationOn fontSize="small" color="action" />
                    <Typography variant="body2" color="textSecondary" noWrap sx={{ ml: 0.5 }}>
                      {parkingLot.address.street}, {parkingLot.address.city}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={parkingLot.rating.average} precision={0.1} size="small" readOnly />
                    <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                      ({parkingLot.rating.count} reviews)
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AttachMoney fontSize="small" color="primary" />
                    <Typography variant="h6" color="primary">
                      {formatPrice(parkingLot.pricing.hourly)}/hr
                    </Typography>
                  </Box>
                  
                  {/* Features */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                    {parkingLot.features.slice(0, 3).map(feature => (
                      <Chip
                        key={feature}
                        label={feature.replace('-', ' ')}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                    {parkingLot.features.length > 3 && (
                      <Chip
                        label={`+${parkingLot.features.length - 3} more`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                  
                  {/* Availability */}
                  <Typography variant="body2" color={parkingLot.capacity.available > 0 ? 'success.main' : 'error.main'}>
                    {parkingLot.capacity.available} of {parkingLot.capacity.total} spots available
                  </Typography>
                </CardContent>
                
                <CardActions sx={{ justifyContent: 'space-between' }}>
                  <Button size="small" color="primary">
                    View Details
                  </Button>
                  <Button 
                    size="small" 
                    variant="contained"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/book/${parkingLot.id}`);
                    }}
                  >
                    Book Now
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
        
        {/* No Results */}
        {!loading && results.length === 0 && (
          <Paper sx={{ p: 8, textAlign: 'center' }}>
            <LocalParking sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No parking lots found
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Try adjusting your search criteria or location
            </Typography>
          </Paper>
        )}
        
        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, newPage) => handleSearch(newPage)}
              color="primary"
              size="large"
            />
          </Box>
        )}
      </Container>
    </LocalizationProvider>
  );
};

export default SearchPage;
