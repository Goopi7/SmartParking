const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.headers['auth-token']) {
      token = req.headers['auth-token'];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from token (exclude password)
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Access denied. User not found.'
        });
      }

      if (user.status !== 'active') {
        return res.status(401).json({
          success: false,
          error: 'Account is not active. Please contact support.'
        });
      }

      // Add user to request object
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. Invalid token.'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error in authentication'
    });
  }
};

// Authorize roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. Please log in.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
      });
    }

    next();
  };
};

// Optional auth - don't fail if no token, but set user if valid token
exports.optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.headers['auth-token']) {
      token = req.headers['auth-token'];
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        
        if (user && user.status === 'active') {
          req.user = user;
        }
      } catch (error) {
        // Invalid token, but continue without user
        console.log('Invalid token in optional auth:', error.message);
      }
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next();
  }
};

// Verify parking lot ownership
exports.verifyParkingLotOwnership = async (req, res, next) => {
  try {
    const ParkingLot = require('../models/ParkingLot');
    const parkingLotId = req.params.parkingLotId || req.body.parkingLot || req.params.id;
    
    if (!parkingLotId) {
      return res.status(400).json({
        success: false,
        error: 'Parking lot ID is required'
      });
    }

    const parkingLot = await ParkingLot.findById(parkingLotId);
    
    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        error: 'Parking lot not found'
      });
    }

    // Allow admin access or owner access
    if (req.user.role === 'admin' || parkingLot.owner.toString() === req.user._id.toString()) {
      req.parkingLot = parkingLot;
      next();
    } else {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not own this parking lot.'
      });
    }
  } catch (error) {
    console.error('Parking lot ownership verification error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error verifying ownership'
    });
  }
};

// Verify booking ownership
exports.verifyBookingOwnership = async (req, res, next) => {
  try {
    const Booking = require('../models/Booking');
    const bookingId = req.params.bookingId || req.params.id;
    
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        error: 'Booking ID is required'
      });
    }

    const booking = await Booking.findById(bookingId).populate('parkingLot');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Allow admin access, owner access, or user who made the booking
    const isAdmin = req.user.role === 'admin';
    const isOwner = booking.parkingLot.owner.toString() === req.user._id.toString();
    const isBookingUser = booking.user.toString() === req.user._id.toString();

    if (isAdmin || isOwner || isBookingUser) {
      req.booking = booking;
      next();
    } else {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not have permission to access this booking.'
      });
    }
  } catch (error) {
    console.error('Booking ownership verification error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error verifying booking ownership'
    });
  }
};

// Rate limiting by user
exports.userRateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    if (!req.user) return next();

    const userId = req.user._id.toString();
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old entries
    if (requests.has(userId)) {
      const userRequests = requests.get(userId).filter(time => time > windowStart);
      requests.set(userId, userRequests);
    }

    const userRequests = requests.get(userId) || [];
    
    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }

    userRequests.push(now);
    requests.set(userId, userRequests);
    
    next();
  };
};
