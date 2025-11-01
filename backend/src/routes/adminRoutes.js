const express = require('express');
const { body, query, validationResult } = require('express-validator');
const ParkingLot = require('../models/ParkingLot');
const ParkingSpot = require('../models/ParkingSpot');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { protect, authorize, verifyParkingLotOwnership } = require('../middleware/auth');

const router = express.Router();

// Apply protection and authorization to all routes
router.use(protect);
router.use(authorize('admin', 'owner'));

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin/Owner)
router.get('/dashboard', async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    
    let baseQuery = {};
    if (!isAdmin) {
      baseQuery.owner = req.user._id; // Owners only see their own data
    }

    const [
      parkingLotsCount,
      totalSpots,
      activeBookings,
      totalRevenue,
      recentBookings
    ] = await Promise.all([
      // Total parking lots
      ParkingLot.countDocuments(baseQuery),
      
      // Total parking spots
      ParkingSpot.aggregate([
        ...(isAdmin ? [] : [
          { $lookup: { from: 'parkinglots', localField: 'parkingLot', foreignField: '_id', as: 'parkingLot' } },
          { $match: { 'parkingLot.owner': req.user._id } }
        ]),
        { $group: { _id: null, total: { $sum: 1 } } }
      ]),
      
      // Active bookings
      Booking.aggregate([
        { $match: { status: { $in: ['confirmed', 'active'] } } },
        ...(isAdmin ? [] : [
          { $lookup: { from: 'parkinglots', localField: 'parkingLot', foreignField: '_id', as: 'parkingLot' } },
          { $match: { 'parkingLot.owner': req.user._id } }
        ]),
        { $group: { _id: null, count: { $sum: 1 } } }
      ]),
      
      // Total revenue (completed bookings)
      Booking.aggregate([
        { $match: { status: 'completed' } },
        ...(isAdmin ? [] : [
          { $lookup: { from: 'parkinglots', localField: 'parkingLot', foreignField: '_id', as: 'parkingLot' } },
          { $match: { 'parkingLot.owner': req.user._id } }
        ]),
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]),
      
      // Recent bookings
      Booking.find(
        isAdmin ? {} : { parkingLot: { $in: await ParkingLot.find({ owner: req.user._id }).distinct('_id') } }
      )
        .populate('user', 'firstName lastName')
        .populate('parkingLot', 'name')
        .populate('parkingSpot', 'spotNumber')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    // Get monthly revenue for chart
    const monthlyRevenue = await Booking.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      ...(isAdmin ? [] : [
        { $lookup: { from: 'parkinglots', localField: 'parkingLot', foreignField: '_id', as: 'parkingLot' } },
        { $match: { 'parkingLot.owner': req.user._id } }
      ]),
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$pricing.total' },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          parkingLots: parkingLotsCount,
          totalSpots: totalSpots[0]?.total || 0,
          activeBookings: activeBookings[0]?.count || 0,
          totalRevenue: totalRevenue[0]?.total || 0
        },
        recentBookings,
        monthlyRevenue
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting dashboard data'
    });
  }
});

// @desc    Get parking lots managed by user
// @route   GET /api/admin/parking-lots
// @access  Private (Admin/Owner)
router.get('/parking-lots', [
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('page').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    
    let query = {};
    if (req.user.role !== 'admin') {
      query.owner = req.user._id;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [parkingLots, total] = await Promise.all([
      ParkingLot.find(query)
        .populate('owner', 'firstName lastName email')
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

// @desc    Create parking lot
// @route   POST /api/admin/parking-lots
// @access  Private (Admin/Owner)
router.post('/parking-lots', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('address.street').trim().notEmpty().withMessage('Street address is required'),
  body('address.city').trim().notEmpty().withMessage('City is required'),
  body('address.state').trim().notEmpty().withMessage('State is required'),
  body('address.zipCode').trim().notEmpty().withMessage('Zip code is required'),
  body('coordinates.latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('coordinates.longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  body('capacity.total').isInt({ min: 1 }).withMessage('Total capacity must be at least 1'),
  body('pricing.hourlyRate').isFloat({ min: 0 }).withMessage('Hourly rate must be a positive number')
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

    const parkingLotData = {
      ...req.body,
      owner: req.user._id
    };

    const parkingLot = await ParkingLot.create(parkingLotData);

    res.status(201).json({
      success: true,
      message: 'Parking lot created successfully',
      data: { parkingLot }
    });
  } catch (error) {
    console.error('Create parking lot error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error creating parking lot'
    });
  }
});

// @desc    Update parking lot
// @route   PUT /api/admin/parking-lots/:id
// @access  Private (Admin/Owner)
router.put('/parking-lots/:id', verifyParkingLotOwnership, [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('pricing.hourlyRate').optional().isFloat({ min: 0 }),
  body('pricing.dailyRate').optional().isFloat({ min: 0 }),
  body('pricing.monthlyRate').optional().isFloat({ min: 0 }),
  body('status').optional().isIn(['active', 'inactive', 'maintenance'])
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

    const parkingLot = req.parkingLot;
    
    // Update allowed fields
    const allowedFields = [
      'name', 'description', 'pricing', 'operatingHours', 
      'amenities', 'rules', 'images', 'contactInfo', 'status', 'settings'
    ];

    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        if (key === 'pricing' || key === 'operatingHours' || key === 'settings') {
          // Merge nested objects
          parkingLot[key] = { ...parkingLot[key].toObject(), ...req.body[key] };
        } else {
          parkingLot[key] = req.body[key];
        }
      }
    });

    await parkingLot.save();

    res.json({
      success: true,
      message: 'Parking lot updated successfully',
      data: { parkingLot }
    });
  } catch (error) {
    console.error('Update parking lot error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error updating parking lot'
    });
  }
});

// @desc    Delete parking lot
// @route   DELETE /api/admin/parking-lots/:id
// @access  Private (Admin/Owner)
router.delete('/parking-lots/:id', verifyParkingLotOwnership, async (req, res) => {
  try {
    const parkingLot = req.parkingLot;

    // Check for active bookings
    const activeBookings = await Booking.countDocuments({
      parkingLot: parkingLot._id,
      status: { $in: ['confirmed', 'active'] }
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete parking lot with active bookings'
      });
    }

    // Delete all spots first
    await ParkingSpot.deleteMany({ parkingLot: parkingLot._id });
    
    // Delete the parking lot
    await parkingLot.deleteOne();

    res.json({
      success: true,
      message: 'Parking lot deleted successfully'
    });
  } catch (error) {
    console.error('Delete parking lot error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error deleting parking lot'
    });
  }
});

// @desc    Get parking spots for a lot
// @route   GET /api/admin/parking-lots/:id/spots
// @access  Private (Admin/Owner)
router.get('/parking-lots/:id/spots', verifyParkingLotOwnership, async (req, res) => {
  try {
    const spots = await ParkingSpot.find({ parkingLot: req.params.id })
      .populate('currentBooking', 'user timeSlot status metadata')
      .sort({ floor: 1, section: 1, spotNumber: 1 });

    res.json({
      success: true,
      count: spots.length,
      data: { spots }
    });
  } catch (error) {
    console.error('Get spots error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting parking spots'
    });
  }
});

// @desc    Create parking spots
// @route   POST /api/admin/parking-lots/:id/spots
// @access  Private (Admin/Owner)
router.post('/parking-lots/:id/spots', verifyParkingLotOwnership, [
  body('spots').isArray().withMessage('Spots must be an array'),
  body('spots.*.spotNumber').trim().notEmpty().withMessage('Spot number is required'),
  body('spots.*.coordinates.x').isNumeric().withMessage('X coordinate is required'),
  body('spots.*.coordinates.y').isNumeric().withMessage('Y coordinate is required'),
  body('spots.*.type').optional().isIn(['regular', 'compact', 'large', 'handicap', 'electric', 'motorcycle'])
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

    const { spots } = req.body;
    const parkingLotId = req.params.id;

    // Add parking lot reference to each spot
    const spotsToCreate = spots.map(spot => ({
      ...spot,
      parkingLot: parkingLotId
    }));

    const createdSpots = await ParkingSpot.insertMany(spotsToCreate);

    // Update parking lot capacity
    const totalSpots = await ParkingSpot.countDocuments({ parkingLot: parkingLotId });
    await ParkingLot.findByIdAndUpdate(parkingLotId, {
      'capacity.total': totalSpots,
      'capacity.available': totalSpots
    });

    res.status(201).json({
      success: true,
      message: `${createdSpots.length} parking spots created successfully`,
      data: { spots: createdSpots }
    });
  } catch (error) {
    console.error('Create spots error:', error);
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        error: 'Duplicate spot number found'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Server error creating parking spots'
      });
    }
  }
});

// @desc    Update parking spot
// @route   PUT /api/admin/spots/:spotId
// @access  Private (Admin/Owner)
router.put('/spots/:spotId', async (req, res) => {
  try {
    const spot = await ParkingSpot.findById(req.params.spotId).populate('parkingLot');
    
    if (!spot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Check ownership
    if (req.user.role !== 'admin' && spot.parkingLot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Update allowed fields
    const allowedFields = ['status', 'pricing', 'features', 'accessibility', 'maintenanceNotes'];
    
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        if (key === 'pricing' || key === 'accessibility') {
          spot[key] = { ...spot[key].toObject(), ...req.body[key] };
        } else {
          spot[key] = req.body[key];
        }
      }
    });

    await spot.save();

    res.json({
      success: true,
      message: 'Parking spot updated successfully',
      data: { spot }
    });
  } catch (error) {
    console.error('Update spot error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error updating parking spot'
    });
  }
});

// @desc    Get bookings for managed parking lots
// @route   GET /api/admin/bookings
// @access  Private (Admin/Owner)
router.get('/bookings', [
  query('status').optional().isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired', 'refunded']),
  query('parkingLot').optional().isMongoId(),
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
      parkingLot,
      limit = 20,
      page = 1
    } = req.query;

    let query = {};

    // If not admin, only show bookings for owned parking lots
    if (req.user.role !== 'admin') {
      const ownedParkingLots = await ParkingLot.find({ owner: req.user._id }).distinct('_id');
      query.parkingLot = { $in: ownedParkingLots };
    }

    if (status) query.status = status;
    if (parkingLot) {
      // Verify ownership if specified
      if (req.user.role !== 'admin') {
        const lot = await ParkingLot.findById(parkingLot);
        if (!lot || lot.owner.toString() !== req.user._id.toString()) {
          return res.status(403).json({
            success: false,
            error: 'Access denied to this parking lot'
          });
        }
      }
      query.parkingLot = parkingLot;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('user', 'firstName lastName email phone')
        .populate('parkingLot', 'name address')
        .populate('parkingSpot', 'spotNumber floor section')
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
    console.error('Get admin bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting bookings'
    });
  }
});

// @desc    Get users (Admin only)
// @route   GET /api/admin/users
// @access  Private (Admin)
router.get('/users', authorize('admin'), [
  query('role').optional().isIn(['user', 'owner', 'admin']),
  query('status').optional().isIn(['active', 'inactive', 'suspended']),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('page').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const {
      role,
      status,
      limit = 20,
      page = 1,
      search
    } = req.query;

    let query = {};
    
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: users.length,
      total,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: { users }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting users'
    });
  }
});

// @desc    Update user status (Admin only)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
router.put('/users/:id/status', authorize('admin'), [
  body('status').isIn(['active', 'inactive', 'suspended']).withMessage('Valid status is required')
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

    const { status } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, select: '-password' }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      data: { user }
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error updating user status'
    });
  }
});

module.exports = router;
