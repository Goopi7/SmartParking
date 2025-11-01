const express = require('express');
const { body, query, validationResult } = require('express-validator');
const ParkingLot = require('../models/ParkingLot');
const ParkingSpot = require('../models/ParkingSpot');
const Booking = require('../models/Booking');
const { protect, authorize, optionalAuth, verifyBookingOwnership } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all parking lots
// @route   GET /api/parking/lots
// @access  Public
router.get('/lots', optionalAuth, [
  query('city').optional().trim().isLength({ min: 2, max: 50 }),
  query('state').optional().trim().isLength({ min: 2, max: 50 }),
  query('latitude').optional().isFloat({ min: -90, max: 90 }),
  query('longitude').optional().isFloat({ min: -180, max: 180 }),
  query('radius').optional().isFloat({ min: 0.1, max: 50 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('page').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      city,
      state,
      latitude,
      longitude,
      radius = 10, // km
      limit = 10,
      page = 1,
      minPrice,
      maxPrice,
      amenities,
      status = 'active'
    } = req.query;

    let query = { status };

    // Location-based filtering
    if (latitude && longitude) {
      query.coordinates = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseFloat(radius) * 1000 // Convert km to meters
        }
      };
    } else if (city || state) {
      if (city) query['address.city'] = new RegExp(city, 'i');
      if (state) query['address.state'] = new RegExp(state, 'i');
    }

    // Price filtering
    if (minPrice) query['pricing.hourlyRate'] = { $gte: parseFloat(minPrice) };
    if (maxPrice) {
      query['pricing.hourlyRate'] = {
        ...query['pricing.hourlyRate'],
        $lte: parseFloat(maxPrice)
      };
    }

    // Amenities filtering
    if (amenities) {
      const amenityList = amenities.split(',');
      query.amenities = { $in: amenityList };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [parkingLots, total] = await Promise.all([
      ParkingLot.find(query)
        .populate('owner', 'firstName lastName')
        .select('-owner.password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      ParkingLot.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: parkingLots.length,
      total,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: { parkingLots }
    });
  } catch (error) {
    console.error('Get parking lots error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting parking lots'
    });
  }
});

// @desc    Get single parking lot
// @route   GET /api/parking/lots/:id
// @access  Public
router.get('/lots/:id', optionalAuth, async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id)
      .populate('owner', 'firstName lastName email phone');

    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        error: 'Parking lot not found'
      });
    }

    // Get available spots count
    const spotsCount = await ParkingSpot.aggregate([
      { $match: { parkingLot: parkingLot._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const spotsCounts = {
      available: 0,
      occupied: 0,
      reserved: 0,
      maintenance: 0,
      disabled: 0
    };

    spotsCount.forEach(item => {
      spotsCounts[item._id] = item.count;
    });

    res.json({
      success: true,
      data: {
        parkingLot: {
          ...parkingLot.toObject(),
          spotsCount: spotsCounts
        }
      }
    });
  } catch (error) {
    console.error('Get parking lot error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting parking lot'
    });
  }
});

// @desc    Get parking spots for a lot
// @route   GET /api/parking/lots/:id/spots
// @access  Public
router.get('/lots/:id/spots', optionalAuth, [
  query('status').optional().isIn(['available', 'occupied', 'reserved', 'maintenance', 'disabled']),
  query('type').optional().isIn(['regular', 'compact', 'large', 'handicap', 'electric', 'motorcycle']),
  query('floor').optional().trim(),
  query('section').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { status, type, floor, section } = req.query;
    const { id: parkingLotId } = req.params;

    // Check if parking lot exists
    const parkingLot = await ParkingLot.findById(parkingLotId);
    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        error: 'Parking lot not found'
      });
    }

    let query = { parkingLot: parkingLotId };

    if (status) query.status = status;
    if (type) query.type = type;
    if (floor) query.floor = floor;
    if (section) query.section = section;

    const spots = await ParkingSpot.find(query)
      .populate('currentBooking', 'user timeSlot status')
      .sort({ floor: 1, section: 1, spotNumber: 1 });

    res.json({
      success: true,
      count: spots.length,
      data: { spots }
    });
  } catch (error) {
    console.error('Get parking spots error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting parking spots'
    });
  }
});

// @desc    Create a booking
// @route   POST /api/parking/book
// @access  Private
router.post('/book', protect, [
  body('parkingSpotId').isMongoId().withMessage('Valid parking spot ID is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('vehicle.licensePlate').trim().notEmpty().withMessage('License plate is required'),
  body('paymentMethod').isIn(['credit_card', 'debit_card', 'paypal', 'apple_pay', 'google_pay']).withMessage('Valid payment method is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      parkingSpotId,
      startTime,
      endTime,
      vehicle,
      paymentMethod,
      promoCode
    } = req.body;

    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    // Validation checks
    if (startDate >= endDate) {
      return res.status(400).json({
        success: false,
        error: 'End time must be after start time'
      });
    }

    if (startDate <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Start time must be in the future'
      });
    }

    // Get parking spot with parking lot info
    const parkingSpot = await ParkingSpot.findById(parkingSpotId).populate('parkingLot');
    
    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Check if spot is available for the time period
    const isAvailable = await parkingSpot.isAvailableForPeriod(startDate, endDate);
    
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        error: 'Parking spot is not available for the selected time period'
      });
    }

    // Calculate pricing
    const pricing = await parkingSpot.calculatePrice(startDate, endDate);

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      parkingLot: parkingSpot.parkingLot._id,
      parkingSpot: parkingSpotId,
      vehicle: {
        licensePlate: vehicle.licensePlate.toUpperCase(),
        make: vehicle.make,
        model: vehicle.model,
        color: vehicle.color
      },
      timeSlot: {
        startTime: startDate,
        endTime: endDate
      },
      pricing: {
        baseRate: pricing.baseRate,
        modifier: pricing.modifier,
        subtotal: pricing.totalPrice,
        taxes: pricing.totalPrice * 0.08, // 8% tax
        fees: 2.50, // Service fee
        total: pricing.totalPrice + (pricing.totalPrice * 0.08) + 2.50,
        currency: pricing.currency
      },
      payment: {
        method: paymentMethod
      },
      metadata: {
        bookingSource: 'web',
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
        promoCode
      }
    });

    // Populate the created booking
    await booking.populate([
      { path: 'parkingLot', select: 'name address coordinates' },
      { path: 'parkingSpot', select: 'spotNumber floor section fullSpotId' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking }
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error creating booking'
    });
  }
});

// @desc    Get user bookings
// @route   GET /api/parking/bookings
// @access  Private
router.get('/bookings', protect, [
  query('status').optional().isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired', 'refunded']),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('page').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      status,
      limit = 10,
      page = 1
    } = req.query;

    let query = { user: req.user._id };

    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('parkingLot', 'name address coordinates')
        .populate('parkingSpot', 'spotNumber floor section fullSpotId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Booking.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: bookings.length,
      total,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: { bookings }
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting bookings'
    });
  }
});

// @desc    Get single booking
// @route   GET /api/parking/bookings/:id
// @access  Private
router.get('/bookings/:id', protect, verifyBookingOwnership, async (req, res) => {
  try {
    const booking = req.booking;

    await booking.populate([
      { path: 'parkingLot', select: 'name address coordinates contactInfo' },
      { path: 'parkingSpot', select: 'spotNumber floor section fullSpotId features' },
      { path: 'user', select: 'firstName lastName email phone' }
    ]);

    res.json({
      success: true,
      data: { booking }
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting booking'
    });
  }
});

// @desc    Cancel booking
// @route   PUT /api/parking/bookings/:id/cancel
// @access  Private
router.put('/bookings/:id/cancel', protect, verifyBookingOwnership, [
  body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const booking = req.booking;
    const { reason } = req.body;

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        error: 'Booking cannot be cancelled. It must be at least 1 hour before the start time.'
      });
    }

    // Update booking status
    booking.status = 'cancelled';
    booking.cancellation = {
      reason: reason || 'User cancelled',
      cancelledAt: new Date(),
      cancelledBy: req.user._id,
      refundEligible: true
    };

    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error cancelling booking'
    });
  }
});

// @desc    Check in to parking spot
// @route   PUT /api/parking/bookings/:id/checkin
// @access  Private
router.put('/bookings/:id/checkin', protect, verifyBookingOwnership, [
  body('method').optional().isIn(['qr_code', 'license_plate', 'manual']),
  body('location.latitude').optional().isFloat({ min: -90, max: 90 }),
  body('location.longitude').optional().isFloat({ min: -180, max: 180 }),
  body('notes').optional().trim().isLength({ max: 200 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const booking = req.booking;
    const { method = 'qr_code', location, notes } = req.body;

    try {
      await booking.checkIn(method, location, notes);

      res.json({
        success: true,
        message: 'Checked in successfully',
        data: { booking }
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  } catch (error) {
    console.error('Check in error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during check in'
    });
  }
});

// @desc    Check out from parking spot
// @route   PUT /api/parking/bookings/:id/checkout
// @access  Private
router.put('/bookings/:id/checkout', protect, verifyBookingOwnership, [
  body('method').optional().isIn(['qr_code', 'license_plate', 'manual']),
  body('location.latitude').optional().isFloat({ min: -90, max: 90 }),
  body('location.longitude').optional().isFloat({ min: -180, max: 180 }),
  body('notes').optional().trim().isLength({ max: 200 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const booking = req.booking;
    const { method = 'qr_code', location, notes } = req.body;

    try {
      await booking.checkOut(method, location, notes);

      res.json({
        success: true,
        message: 'Checked out successfully',
        data: { 
          booking,
          overstayFee: booking.checkOut.overstayFee > 0 ? booking.checkOut.overstayFee : null
        }
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  } catch (error) {
    console.error('Check out error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during check out'
    });
  }
});

// @desc    Add feedback for booking
// @route   PUT /api/parking/bookings/:id/feedback
// @access  Private
router.put('/bookings/:id/feedback', protect, verifyBookingOwnership, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const booking = req.booking;
    const { rating, comment } = req.body;

    // Only allow feedback for completed bookings
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Feedback can only be added to completed bookings'
      });
    }

    booking.feedback = {
      rating,
      comment,
      submittedAt: new Date()
    };

    await booking.save();

    // Update parking lot rating
    const allBookings = await Booking.find({
      parkingLot: booking.parkingLot,
      'feedback.rating': { $exists: true }
    }).select('feedback.rating');

    if (allBookings.length > 0) {
      const totalRating = allBookings.reduce((sum, b) => sum + b.feedback.rating, 0);
      const averageRating = totalRating / allBookings.length;

      await ParkingLot.findByIdAndUpdate(booking.parkingLot, {
        'rating.average': Math.round(averageRating * 10) / 10, // Round to 1 decimal
        'rating.count': allBookings.length
      });
    }

    res.json({
      success: true,
      message: 'Feedback added successfully',
      data: { booking }
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error adding feedback'
    });
  }
});

module.exports = router;
