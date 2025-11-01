const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Booking must have a user']
  },
  parkingLot: {
    type: mongoose.Schema.ObjectId,
    ref: 'ParkingLot',
    required: [true, 'Booking must have a parking lot']
  },
  parkingSpot: {
    type: mongoose.Schema.ObjectId,
    ref: 'ParkingSpot',
    required: [true, 'Booking must have a parking spot']
  },
  vehicle: {
    licensePlate: {
      type: String,
      required: [true, 'License plate is required'],
      uppercase: true,
      trim: true
    },
    make: String,
    model: String,
    color: String
  },
  timeSlot: {
    startTime: {
      type: Date,
      required: [true, 'Start time is required']
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required']
    },
    duration: {
      type: Number, // in minutes
      required: true
    }
  },
  pricing: {
    baseRate: {
      type: Number,
      required: [true, 'Base rate is required']
    },
    modifier: {
      type: Number,
      default: 1
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required']
    },
    taxes: {
      type: Number,
      default: 0
    },
    fees: {
      type: Number,
      default: 0
    },
    discounts: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: [true, 'Total is required']
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  status: {
    type: String,
    enum: [
      'pending',     // Payment pending
      'confirmed',   // Payment completed, booking confirmed
      'active',      // User has checked in
      'completed',   // User has checked out
      'cancelled',   // Booking cancelled by user
      'expired',     // Booking expired (no show)
      'refunded'     // Booking refunded
    ],
    default: 'pending'
  },
  payment: {
    method: {
      type: String,
      enum: ['credit_card', 'debit_card', 'paypal', 'apple_pay', 'google_pay', 'cash'],
      required: [true, 'Payment method is required']
    },
    transactionId: String,
    paymentIntentId: String, // Stripe payment intent ID
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending'
    },
    paidAt: Date,
    refundedAt: Date,
    refundAmount: {
      type: Number,
      default: 0
    }
  },
  checkIn: {
    time: Date,
    method: {
      type: String,
      enum: ['qr_code', 'license_plate', 'manual', 'sensor'],
      default: 'qr_code'
    },
    location: {
      latitude: Number,
      longitude: Number
    },
    notes: String
  },
  checkOut: {
    time: Date,
    method: {
      type: String,
      enum: ['qr_code', 'license_plate', 'manual', 'sensor'],
      default: 'qr_code'
    },
    location: {
      latitude: Number,
      longitude: Number
    },
    notes: String,
    overstayMinutes: {
      type: Number,
      default: 0
    },
    overstayFee: {
      type: Number,
      default: 0
    }
  },
  notifications: {
    confirmationSent: {
      type: Boolean,
      default: false
    },
    reminderSent: {
      type: Boolean,
      default: false
    },
    checkInReminderSent: {
      type: Boolean,
      default: false
    },
    expiringSoonSent: {
      type: Boolean,
      default: false
    }
  },
  metadata: {
    bookingSource: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web'
    },
    userAgent: String,
    ipAddress: String,
    promoCode: String,
    referenceNumber: {
      type: String,
      unique: true
    }
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  cancellation: {
    reason: String,
    cancelledAt: Date,
    cancelledBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    refundEligible: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for actual duration (check-in to check-out)
bookingSchema.virtual('actualDuration').get(function() {
  if (this.checkIn.time && this.checkOut.time) {
    return Math.ceil((this.checkOut.time - this.checkIn.time) / (1000 * 60)); // in minutes
  }
  return null;
});

// Virtual for booking status display
bookingSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    pending: 'Payment Pending',
    confirmed: 'Confirmed',
    active: 'Active',
    completed: 'Completed',
    cancelled: 'Cancelled',
    expired: 'Expired',
    refunded: 'Refunded'
  };
  return statusMap[this.status] || this.status;
});

// Virtual for time until start
bookingSchema.virtual('timeUntilStart').get(function() {
  const now = new Date();
  const start = new Date(this.timeSlot.startTime);
  return start - now; // milliseconds until start
});

// Virtual for is active now
bookingSchema.virtual('isActiveNow').get(function() {
  const now = new Date();
  return now >= this.timeSlot.startTime && now <= this.timeSlot.endTime;
});

// Indexes for efficient querying
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ parkingLot: 1, 'timeSlot.startTime': 1 });
bookingSchema.index({ parkingSpot: 1, 'timeSlot.startTime': 1 });
bookingSchema.index({ status: 1, 'timeSlot.startTime': 1 });
bookingSchema.index({ 'vehicle.licensePlate': 1 });
bookingSchema.index({ 'metadata.referenceNumber': 1 });

// Pre-save middleware to calculate duration and generate reference number
bookingSchema.pre('save', function(next) {
  // Calculate duration in minutes
  if (this.timeSlot.startTime && this.timeSlot.endTime) {
    this.timeSlot.duration = Math.ceil(
      (this.timeSlot.endTime - this.timeSlot.startTime) / (1000 * 60)
    );
  }

  // Generate reference number if not exists
  if (!this.metadata.referenceNumber) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.metadata.referenceNumber = `PK${timestamp}${random}`.toUpperCase();
  }

  // Calculate total price
  this.pricing.total = this.pricing.subtotal + this.pricing.taxes + this.pricing.fees - this.pricing.discounts;

  next();
});

// Pre-save middleware to update parking spot status
bookingSchema.pre('save', async function(next) {
  if (this.isModified('status')) {
    try {
      const ParkingSpot = mongoose.model('ParkingSpot');
      
      if (this.status === 'confirmed') {
        // Mark spot as reserved
        await ParkingSpot.findByIdAndUpdate(this.parkingSpot, {
          status: 'reserved',
          currentBooking: this._id
        });
      } else if (this.status === 'active') {
        // Mark spot as occupied
        await ParkingSpot.findByIdAndUpdate(this.parkingSpot, {
          status: 'occupied',
          lastOccupied: new Date()
        });
      } else if (['completed', 'cancelled', 'expired'].includes(this.status)) {
        // Mark spot as available
        await ParkingSpot.findByIdAndUpdate(this.parkingSpot, {
          status: 'available',
          currentBooking: null
        });
      }
    } catch (error) {
      console.error('Error updating parking spot status:', error);
    }
  }
  next();
});

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const startTime = new Date(this.timeSlot.startTime);
  const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);
  
  // Can cancel if more than 1 hour before start time and status allows
  return hoursUntilStart > 1 && ['pending', 'confirmed'].includes(this.status);
};

// Method to check if booking is eligible for refund
bookingSchema.methods.isRefundEligible = function() {
  const now = new Date();
  const startTime = new Date(this.timeSlot.startTime);
  const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);
  
  // Full refund if more than 24 hours, partial if more than 2 hours
  if (hoursUntilStart > 24) return { eligible: true, percentage: 100 };
  if (hoursUntilStart > 2) return { eligible: true, percentage: 50 };
  return { eligible: false, percentage: 0 };
};

// Method to calculate overstay fee
bookingSchema.methods.calculateOverstayFee = function() {
  if (!this.checkOut.time || !this.checkOut.overstayMinutes) return 0;
  
  // Overstay fee is typically 1.5x the hourly rate
  const overstayHours = Math.ceil(this.checkOut.overstayMinutes / 60);
  const overstayRate = this.pricing.baseRate * 1.5;
  
  return Math.round(overstayHours * overstayRate * 100) / 100;
};

// Method to perform check in
bookingSchema.methods.performCheckIn = async function(method = 'qr_code', location = null, notes = null) {
  if (this.status !== 'confirmed') {
    throw new Error('Booking must be confirmed to check in');
  }

  const now = new Date();
  if (now < this.timeSlot.startTime) {
    throw new Error('Check-in time has not arrived yet');
  }

  this.checkIn.time = now;
  this.checkIn.method = method;
  if (location) this.checkIn.location = location;
  if (notes) this.checkIn.notes = notes;
  this.status = 'active';

  return this.save();
};

// Method to perform check out
bookingSchema.methods.performCheckOut = async function(method = 'qr_code', location = null, notes = null) {
  if (this.status !== 'active') {
    throw new Error('Booking must be active to check out');
  }

  const now = new Date();
  const plannedEndTime = new Date(this.timeSlot.endTime);
  
  this.checkOut.time = now;
  this.checkOut.method = method;
  if (location) this.checkOut.location = location;
  if (notes) this.checkOut.notes = notes;

  // Calculate overstay
  if (now > plannedEndTime) {
    this.checkOut.overstayMinutes = Math.ceil((now - plannedEndTime) / (1000 * 60));
    this.checkOut.overstayFee = this.calculateOverstayFee();
  }

  this.status = 'completed';

  return this.save();
};

// Static method to find conflicting bookings
bookingSchema.statics.findConflicting = function(parkingSpotId, startTime, endTime, excludeBookingId = null) {
  const query = {
    parkingSpot: parkingSpotId,
    status: { $in: ['confirmed', 'active'] },
    $or: [
      {
        'timeSlot.startTime': { $lt: endTime },
        'timeSlot.endTime': { $gt: startTime }
      }
    ]
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return this.find(query);
};

// Static method to find active bookings for a user
bookingSchema.statics.findActiveForUser = function(userId) {
  return this.find({
    user: userId,
    status: { $in: ['confirmed', 'active'] }
  }).populate('parkingLot parkingSpot');
};

module.exports = mongoose.model('Booking', bookingSchema);
