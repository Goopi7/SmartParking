const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// @desc    Get user dashboard data
// @route   GET /api/user/dashboard
// @access  Private
router.get('/dashboard', async (req, res) => {
  try {
    const Booking = require('../models/Booking');
    const ParkingLot = require('../models/ParkingLot');

    const userId = req.user._id;

    // Get user booking statistics
    const [
      totalBookings,
      activeBookings,
      completedBookings,
      totalSpent,
      recentBookings,
      upcomingBookings
    ] = await Promise.all([
      Booking.countDocuments({ user: userId }),
      Booking.countDocuments({ user: userId, status: { $in: ['confirmed', 'active'] } }),
      Booking.countDocuments({ user: userId, status: 'completed' }),
      Booking.aggregate([
        { $match: { user: userId, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]),
      Booking.find({ user: userId })
        .populate('parkingLot', 'name address')
        .populate('parkingSpot', 'spotNumber')
        .sort({ createdAt: -1 })
        .limit(5),
      Booking.find({
        user: userId,
        status: { $in: ['confirmed', 'active'] },
        'timeSlot.startTime': { $gte: new Date() }
      })
        .populate('parkingLot', 'name address coordinates')
        .populate('parkingSpot', 'spotNumber floor section')
        .sort({ 'timeSlot.startTime': 1 })
        .limit(3)
    ]);

    // Get favorite parking lots (most frequently used)
    const favoriteSpots = await Booking.aggregate([
      { $match: { user: userId, status: 'completed' } },
      {
        $group: {
          _id: '$parkingLot',
          bookingCount: { $sum: 1 },
          lastUsed: { $max: '$createdAt' }
        }
      },
      { $sort: { bookingCount: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: 'parkinglots',
          localField: '_id',
          foreignField: '_id',
          as: 'parkingLot'
        }
      },
      { $unwind: '$parkingLot' }
    ]);

    res.json({
      success: true,
      data: {
        statistics: {
          totalBookings,
          activeBookings,
          completedBookings,
          totalSpent: totalSpent[0]?.total || 0
        },
        recentBookings,
        upcomingBookings,
        favoriteSpots
      }
    });
  } catch (error) {
    console.error('User dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting dashboard data'
    });
  }
});

// @desc    Get nearby parking lots
// @route   GET /api/user/nearby
// @access  Private
router.get('/nearby', async (req, res) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
    }

    const ParkingLot = require('../models/ParkingLot');

    const nearbyParkingLots = await ParkingLot.find({
      status: 'active',
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseFloat(radius) * 1000 // Convert km to meters
        }
      }
    })
      .populate('owner', 'firstName lastName')
      .limit(20);

    res.json({
      success: true,
      count: nearbyParkingLots.length,
      data: { parkingLots: nearbyParkingLots }
    });
  } catch (error) {
    console.error('Nearby parking lots error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error finding nearby parking lots'
    });
  }
});

// @desc    Get user booking history
// @route   GET /api/user/bookings/history
// @access  Private
router.get('/bookings/history', async (req, res) => {
  try {
    const { limit = 10, page = 1, status } = req.query;
    const userId = req.user._id;

    const Booking = require('../models/Booking');

    let query = { user: userId };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('parkingLot', 'name address coordinates')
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
    console.error('Booking history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting booking history'
    });
  }
});

// @desc    Search parking lots
// @route   GET /api/user/search
// @access  Private
router.get('/search', async (req, res) => {
  try {
    const {
      query: searchQuery,
      city,
      state,
      latitude,
      longitude,
      radius = 10,
      minPrice,
      maxPrice,
      amenities,
      startTime,
      endTime,
      limit = 10,
      page = 1,
      sortBy = 'distance'
    } = req.query;

    const ParkingLot = require('../models/ParkingLot');
    const ParkingSpot = require('../models/ParkingSpot');

    let matchQuery = { status: 'active' };

    // Text search
    if (searchQuery) {
      matchQuery.$or = [
        { name: new RegExp(searchQuery, 'i') },
        { description: new RegExp(searchQuery, 'i') },
        { 'address.street': new RegExp(searchQuery, 'i') },
        { 'address.city': new RegExp(searchQuery, 'i') }
      ];
    }

    // Location filtering
    if (latitude && longitude) {
      matchQuery.coordinates = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseFloat(radius) * 1000
        }
      };
    } else if (city || state) {
      if (city) matchQuery['address.city'] = new RegExp(city, 'i');
      if (state) matchQuery['address.state'] = new RegExp(state, 'i');
    }

    // Price filtering
    if (minPrice) matchQuery['pricing.hourlyRate'] = { $gte: parseFloat(minPrice) };
    if (maxPrice) {
      matchQuery['pricing.hourlyRate'] = {
        ...matchQuery['pricing.hourlyRate'],
        $lte: parseFloat(maxPrice)
      };
    }

    // Amenities filtering
    if (amenities) {
      const amenityList = amenities.split(',');
      matchQuery.amenities = { $in: amenityList };
    }

    let sortOptions = {};
    switch (sortBy) {
      case 'price_low':
        sortOptions = { 'pricing.hourlyRate': 1 };
        break;
      case 'price_high':
        sortOptions = { 'pricing.hourlyRate': -1 };
        break;
      case 'rating':
        sortOptions = { 'rating.average': -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      default:
        // Distance sorting is handled by $near
        sortOptions = { createdAt: -1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let parkingLots = await ParkingLot.find(matchQuery)
      .populate('owner', 'firstName lastName')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    // If time range specified, filter by availability
    if (startTime && endTime && parkingLots.length > 0) {
      const startDate = new Date(startTime);
      const endDate = new Date(endTime);

      const parkingLotIds = parkingLots.map(lot => lot._id);

      // Find lots with available spots for the time period
      const availabilityPromises = parkingLotIds.map(async (lotId) => {
        const availableSpots = await ParkingSpot.find({
          parkingLot: lotId,
          status: 'available'
        });

        // Check each spot's availability for the time period
        const spotAvailabilityPromises = availableSpots.map(spot =>
          spot.isAvailableForPeriod(startDate, endDate)
        );

        const availabilityResults = await Promise.all(spotAvailabilityPromises);
        const hasAvailableSpots = availabilityResults.some(available => available);

        return { lotId, hasAvailableSpots };
      });

      const availabilityResults = await Promise.all(availabilityPromises);
      const availableLotIds = availabilityResults
        .filter(result => result.hasAvailableSpots)
        .map(result => result.lotId);

      parkingLots = parkingLots.filter(lot =>
        availableLotIds.some(id => id.equals(lot._id))
      );
    }

    const total = await ParkingLot.countDocuments(matchQuery);

    res.json({
      success: true,
      count: parkingLots.length,
      total,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      filters: {
        query: searchQuery,
        city,
        state,
        location: latitude && longitude ? { latitude, longitude, radius } : null,
        priceRange: minPrice || maxPrice ? { min: minPrice, max: maxPrice } : null,
        amenities: amenities ? amenities.split(',') : null,
        timeRange: startTime && endTime ? { startTime, endTime } : null,
        sortBy
      },
      data: { parkingLots }
    });
  } catch (error) {
    console.error('Search parking lots error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error searching parking lots'
    });
  }
});

// @desc    Get user favorites
// @route   GET /api/user/favorites
// @access  Private
router.get('/favorites', async (req, res) => {
  try {
    const userId = req.user._id;
    const User = require('../models/User');

    const user = await User.findById(userId).populate('favorites', 'name address pricing rating');

    if (!user.favorites) {
      user.favorites = [];
      await user.save();
    }

    res.json({
      success: true,
      count: user.favorites.length,
      data: { favorites: user.favorites }
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting favorites'
    });
  }
});

// @desc    Add to favorites
// @route   POST /api/user/favorites/:parkingLotId
// @access  Private
router.post('/favorites/:parkingLotId', async (req, res) => {
  try {
    const userId = req.user._id;
    const { parkingLotId } = req.params;

    const User = require('../models/User');
    const ParkingLot = require('../models/ParkingLot');

    // Check if parking lot exists
    const parkingLot = await ParkingLot.findById(parkingLotId);
    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        error: 'Parking lot not found'
      });
    }

    const user = await User.findById(userId);
    
    if (!user.favorites) {
      user.favorites = [];
    }

    // Check if already in favorites
    if (!user.favorites.includes(parkingLotId)) {
      user.favorites.push(parkingLotId);
      await user.save();
    }

    res.json({
      success: true,
      message: 'Added to favorites',
      data: { favorites: user.favorites }
    });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error adding to favorites'
    });
  }
});

// @desc    Remove from favorites
// @route   DELETE /api/user/favorites/:parkingLotId
// @access  Private
router.delete('/favorites/:parkingLotId', async (req, res) => {
  try {
    const userId = req.user._id;
    const { parkingLotId } = req.params;

    const User = require('../models/User');

    const user = await User.findById(userId);
    
    if (user.favorites) {
      user.favorites = user.favorites.filter(id => !id.equals(parkingLotId));
      await user.save();
    }

    res.json({
      success: true,
      message: 'Removed from favorites',
      data: { favorites: user.favorites }
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error removing from favorites'
    });
  }
});

module.exports = router;
