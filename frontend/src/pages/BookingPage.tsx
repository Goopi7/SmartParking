import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  Divider,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Chip
} from '@mui/material';
import {
  ArrowBack,
  Schedule,
  DirectionsCar,
  Payment,
  CheckCircle,
  LocalParking,
  AccessTime,
  AttachMoney
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { parkingService } from '../services/parkingService';
import { ParkingLot, Booking } from '../types/parking';
import { useAuth } from '../contexts/AuthContext';
import { format, addHours, differenceInHours } from 'date-fns';

const BookingPage: React.FC = () => {
  const { parkingLotId } = useParams<{ parkingLotId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(0);
  const [parkingLot, setParkingLot] = useState<ParkingLot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  
  const [bookingData, setBookingData] = useState({
    startDateTime: new Date(),
    endDateTime: addHours(new Date(), 2),
    vehicleInfo: {
      licensePlate: user?.vehicleInfo?.[0]?.licensePlate || '',
      make: user?.vehicleInfo?.[0]?.make || '',
      model: user?.vehicleInfo?.[0]?.model || '',
      color: user?.vehicleInfo?.[0]?.color || ''
    },
    paymentMethod: 'card' as 'card' | 'paypal' | 'apple_pay' | 'google_pay',
    notes: ''
  });
  
  const [costEstimate, setCostEstimate] = useState<any>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const steps = ['Date & Time', 'Vehicle Info', 'Payment', 'Confirmation'];
  
  useEffect(() => {
    if (parkingLotId) {
      loadParkingLotDetails();
    }
  }, [parkingLotId]);
  
  useEffect(() => {
    if (parkingLot && activeStep === 0) {
      calculateCost();
    }
  }, [bookingData.startDateTime, bookingData.endDateTime, parkingLot]);
  
  const loadParkingLotDetails = async () => {
    if (!parkingLotId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await parkingService.getParkingLotById(parkingLotId);
      setParkingLot(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load parking lot details');
    } finally {
      setLoading(false);
    }
  };
  
  const calculateCost = async () => {
    if (!parkingLotId) return;
    
    try {
      const response = await parkingService.calculateCost(
        parkingLotId,
        bookingData.startDateTime,
        bookingData.endDateTime
      );
      setCostEstimate(response.data);
    } catch (err: any) {
      console.error('Failed to calculate cost:', err);
    }
  };
  
  const validateStep = (step: number): boolean => {
    const newErrors: { [key: string]: string } = {};
    
    switch (step) {
      case 0: // Date & Time
        if (bookingData.startDateTime <= new Date()) {
          newErrors.startDateTime = 'Start time must be in the future';
        }
        if (bookingData.endDateTime <= bookingData.startDateTime) {
          newErrors.endDateTime = 'End time must be after start time';
        }
        if (differenceInHours(bookingData.endDateTime, bookingData.startDateTime) > 24) {
          newErrors.endDateTime = 'Maximum booking duration is 24 hours';
        }
        break;
        
      case 1: // Vehicle Info
        if (!bookingData.vehicleInfo.licensePlate.trim()) {
          newErrors.licensePlate = 'License plate is required';
        }
        break;
        
      case 2: // Payment
        if (!bookingData.paymentMethod) {
          newErrors.paymentMethod = 'Please select a payment method';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  const handleBookingSubmit = async () => {
    if (!parkingLotId || !costEstimate) return;
    
    setBookingLoading(true);
    setError(null);
    
    try {
      const bookingPayload: Partial<Booking> = {
        parkingLotId,
        vehicleInfo: bookingData.vehicleInfo,
        bookingDetails: {
          startTime: bookingData.startDateTime,
          endTime: bookingData.endDateTime,
          duration: differenceInHours(bookingData.endDateTime, bookingData.startDateTime) * 60
        },
        pricing: costEstimate,
        payment: {
          method: bookingData.paymentMethod,
          status: 'pending'
        },
        notes: bookingData.notes,
        status: 'pending'
      };
      
      const response = await parkingService.createBooking(bookingPayload);
      
      // Navigate to success page or bookings page
      navigate('/bookings', {
        state: {
          successMessage: `Booking confirmed! Your confirmation code is ${response.data.confirmationCode}`
        }
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const getDurationText = () => {
    const hours = differenceInHours(bookingData.endDateTime, bookingData.startDateTime);
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  };
  
  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading booking details...
        </Typography>
      </Container>
    );
  }
  
  if (error && !parkingLot) {
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="error">
          {error}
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
  
  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Select Date & Time
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <DateTimePicker
                label="Start Date & Time"
                value={bookingData.startDateTime}
                onChange={(date) => {
                  if (date) {
                    const currentDuration = differenceInHours(bookingData.endDateTime, bookingData.startDateTime);
                    setBookingData(prev => ({ 
                      ...prev, 
                      startDateTime: date,
                      endDateTime: addHours(date, currentDuration)
                    }));
                  }
                }}
                minDateTime={new Date()}
              />
              
              <DateTimePicker
                label="End Date & Time"
                value={bookingData.endDateTime}
                onChange={(date) => date && setBookingData(prev => ({ ...prev, endDateTime: date }))}
                minDateTime={bookingData.startDateTime}
              />
              
              {errors.startDateTime && (
                <Alert severity="error">{errors.startDateTime}</Alert>
              )}
              {errors.endDateTime && (
                <Alert severity="error">{errors.endDateTime}</Alert>
              )}
              
              {costEstimate && (
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Cost Estimate
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Duration:</Typography>
                        <Typography fontWeight="medium">{getDurationText()}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Base Amount:</Typography>
                        <Typography>{formatPrice(costEstimate.baseAmount)}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Taxes & Fees:</Typography>
                        <Typography>{formatPrice(costEstimate.taxes + costEstimate.fees)}</Typography>
                      </Box>
                      <Divider />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6">Total:</Typography>
                        <Typography variant="h6" color="primary">
                          {formatPrice(costEstimate.totalAmount)}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Box>
        );
        
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Vehicle Information
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="License Plate"
                value={bookingData.vehicleInfo.licensePlate}
                onChange={(e) => setBookingData(prev => ({
                  ...prev,
                  vehicleInfo: { ...prev.vehicleInfo, licensePlate: e.target.value }
                }))}
                error={!!errors.licensePlate}
                helperText={errors.licensePlate}
                required
              />
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Make"
                  value={bookingData.vehicleInfo.make}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    vehicleInfo: { ...prev.vehicleInfo, make: e.target.value }
                  }))}
                />
                
                <TextField
                  fullWidth
                  label="Model"
                  value={bookingData.vehicleInfo.model}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    vehicleInfo: { ...prev.vehicleInfo, model: e.target.value }
                  }))}
                />
              </Box>
              
              <TextField
                fullWidth
                label="Color"
                value={bookingData.vehicleInfo.color}
                onChange={(e) => setBookingData(prev => ({
                  ...prev,
                  vehicleInfo: { ...prev.vehicleInfo, color: e.target.value }
                }))}
              />
            </Box>
          </Box>
        );
        
      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Payment Method
            </Typography>
            <FormControl component="fieldset">
              <RadioGroup
                value={bookingData.paymentMethod}
                onChange={(e) => setBookingData(prev => ({ ...prev, paymentMethod: e.target.value as any }))}
              >
                <FormControlLabel value="card" control={<Radio />} label="Credit/Debit Card" />
                <FormControlLabel value="paypal" control={<Radio />} label="PayPal" />
                <FormControlLabel value="apple_pay" control={<Radio />} label="Apple Pay" />
                <FormControlLabel value="google_pay" control={<Radio />} label="Google Pay" />
              </RadioGroup>
            </FormControl>
            
            {errors.paymentMethod && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.paymentMethod}
              </Alert>
            )}
            
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Notes (Optional)"
              value={bookingData.notes}
              onChange={(e) => setBookingData(prev => ({ ...prev, notes: e.target.value }))}
              sx={{ mt: 3 }}
            />
          </Box>
        );
        
      case 3:
        return (
          <Box sx={{ textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Booking Summary
            </Typography>
            
            <Card sx={{ mt: 3, textAlign: 'left' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {parkingLot?.name}
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  {parkingLot?.address.street}, {parkingLot?.address.city}
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Start:</Typography>
                    <Typography>{format(bookingData.startDateTime, 'MMM dd, yyyy h:mm a')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>End:</Typography>
                    <Typography>{format(bookingData.endDateTime, 'MMM dd, yyyy h:mm a')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Duration:</Typography>
                    <Typography>{getDurationText()}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Vehicle:</Typography>
                    <Typography>{bookingData.vehicleInfo.licensePlate}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Payment:</Typography>
                    <Typography sx={{ textTransform: 'capitalize' }}>
                      {bookingData.paymentMethod.replace('_', ' ')}
                    </Typography>
                  </Box>
                </Box>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total Amount:</Typography>
                  <Typography variant="h6" color="primary">
                    {costEstimate && formatPrice(costEstimate.totalAmount)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
            
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate(-1)}
            sx={{ mb: 2 }}
          >
            Back
          </Button>
          
          <Typography variant="h3" gutterBottom>
            Book Parking
          </Typography>
          
          {parkingLot && (
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <LocalParking color="primary" />
                  <Box>
                    <Typography variant="h6">{parkingLot.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {parkingLot.address.street}, {parkingLot.address.city}
                    </Typography>
                  </Box>
                  <Box sx={{ ml: 'auto', textAlign: 'right' }}>
                    <Typography variant="h6" color="primary">
                      {formatPrice(parkingLot.pricing.hourly)}/hour
                    </Typography>
                    <Chip 
                      label={`${parkingLot.capacity.available} spots available`}
                      color="success"
                      size="small"
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>
        
        <Paper elevation={2} sx={{ p: 4 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {renderStepContent()}
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
            {activeStep > 0 && (
              <Button onClick={handleBack}>
                Back
              </Button>
            )}
            
            {activeStep < steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleNext}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleBookingSubmit}
                disabled={bookingLoading}
                startIcon={bookingLoading ? <CircularProgress size={20} /> : <Payment />}
              >
                {bookingLoading ? 'Processing...' : 'Confirm Booking'}
              </Button>
            )}
          </Box>
        </Paper>
      </Container>
    </LocalizationProvider>
  );
};

export default BookingPage;
