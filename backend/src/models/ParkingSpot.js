const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema({
  parkingLot: {
    type: mongoose.Schema.ObjectId,
    ref: 'ParkingLot',
    required: [true, 'Parking spot must belong to a parking lot']
  },
  spotNumber: {
    type: String,
    required: [true, 'Spot number is required'],
    trim: true
  },
  floor: {
    type: String,
    default: 'Ground',
    trim: true
  },
  section: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['regular', 'compact', 'large', 'handicap', 'electric', 'motorcycle'],
    default: 'regular'
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'maintenance', 'disabled'],
    default: 'available'
  },
  coordinates: {
    x: {
      type: Number,
      required: [true, 'X coordinate is required']
    },
    y: {
      type: Number,
      required: [true, 'Y coordinate is required']
    }
  },
  dimensions: {
    length: {
      type: Number,
      default: 5.5 // meters
    },
    width: {
      type: Number,
      default: 2.5 // meters
    }
  },
  features: [{
    type: String,
    enum: [
      'Covered',
      'EV Charging',
      'Close to Exit',
      'Close to Entrance',
      'Surveillance',
      'Well Lit',
      'Ground Level'
    ]
  }],
  pricing: {
    hourlyRate: {
      type: Number,
      default: null // If null, uses parking lot's rate
    },
    dailyRate: {
      type: Number,
      default: null
    },
    modifier: {
      type: Number,
      default: 1, // Multiplier for base rates (e.g., 1.5 for premium spots)
      min: 0.1,
      max: 5
    }
  },
  accessibility: {
    wheelchairAccessible: {
      type: Boolean,
      default: false
    },
    hasRamp: {
      type: Boolean,
      default: false
    },
    extraWide: {
      type: Boolean,
      default: false
    }
  },
  sensors: {
    hasOccupancySensor: {
      type: Boolean,
      default: false
    },
    sensorId: {
      type: String,
      sparse: true
    },
    lastSensorUpdate: {
      type: Date
    },
    sensorStatus: {
      type: String,
      enum: ['active', 'inactive', 'error'],
      default: 'inactive'
    }
  },
  currentBooking: {
    type: mongoose.Schema.ObjectId,
    ref: 'Booking',
    default: null
  },
  lastOccupied: {
    type: Date
  },
  lastCleaned: {
    type: Date
  },
  maintenanceNotes: [{
    note: String,
    date: {
      type: Date,
      default: Date.now
    },
    reportedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    resolved: {
      type: Boolean,
      default: false
    }
  }],
  statistics: {
    totalBookings: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageOccupancyTime: {
      type: Number,
      default: 0 // in minutes
    },
    utilizationRate: {
      type: Number,
      default: 0 // percentage
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full spot identifier
parkingSpotSchema.virtual('fullSpotId').get(function() {
  let identifier = this.spotNumber;
  if (this.section) identifier = `${this.section}-${identifier}`;
  if (this.floor && this.floor !== 'Ground') identifier = `${this.floor}-${identifier}`;
  return identifier;
});

// Virtual for availability status
parkingSpotSchema.virtual('isAvailable').get(function() {
  return this.status === 'available';
});

// Virtual for area calculation
parkingSpotSchema.virtual('area').get(function() {
  return this.dimensions.length * this.dimensions.width;
});

// Compound indexes for efficient querying
parkingSpotSchema.index({ parkingLot: 1, spotNumber: 1 }, { unique: true });
parkingSpotSchema.index({ parkingLot: 1, status: 1 });
parkingSpotSchema.index({ parkingLot: 1, type: 1 });
parkingSpotSchema.index({ parkingLot: 1, floor: 1, section: 1 });
parkingSpotSchema.index({ 'sensors.sensorId': 1 }, { sparse: true });

// Pre-save middleware to update parking lot capacity
parkingSpotSchema.pre('save', async function(next) {
  if (this.isModified('status')) {
    try {
      const ParkingLot = mongoose.model('ParkingLot');
      const counts = await mongoose.model('ParkingSpot').aggregate([
        { $match: { parkingLot: this.parkingLot } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const statusCounts = {
        available: 0,
        occupied: 0,
        reserved: 0,
        maintenance: 0,
        disabled: 0
      };

      counts.forEach(item => {
        statusCounts[item._id] = item.count;
      });

      await ParkingLot.findByIdAndUpdate(this.parkingLot, {
        'capacity.available': statusCounts.available,
        'capacity.occupied': statusCounts.occupied,
        'capacity.reserved': statusCounts.reserved
      });
    } catch (error) {
      console.error('Error updating parking lot capacity:', error);
    }
  }
  next();
});

// Method to check availability for a time period
parkingSpotSchema.methods.isAvailableForPeriod = async function(startTime, endTime) {
  const Booking = mongoose.model('Booking');
  
  const conflictingBooking = await Booking.findOne({
    parkingSpot: this._id,
    status: { $in: ['confirmed', 'active'] },
    $or: [
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
      }
    ]
  });

  return !conflictingBooking && this.status === 'available';
};

// Method to calculate pricing for a period
parkingSpotSchema.methods.calculatePrice = async function(startTime, endTime) {
  const ParkingLot = mongoose.model('ParkingLot');
  const parkingLot = await ParkingLot.findById(this.parkingLot);
  
  if (!parkingLot) throw new Error('Parking lot not found');

  const durationMs = endTime - startTime;
  const durationHours = Math.ceil(durationMs / (1000 * 60 * 60)); // Round up to nearest hour

  let baseRate = this.pricing.hourlyRate || parkingLot.pricing.hourlyRate;
  let totalPrice = baseRate * durationHours * this.pricing.modifier;

  // Apply daily rate if applicable and cheaper
  if (durationHours >= 24 && (this.pricing.dailyRate || parkingLot.pricing.dailyRate)) {
    const dailyRate = this.pricing.dailyRate || parkingLot.pricing.dailyRate;
    const dailyPrice = Math.ceil(durationHours / 24) * dailyRate * this.pricing.modifier;
    totalPrice = Math.min(totalPrice, dailyPrice);
  }

  return {
    baseRate,
    durationHours,
    modifier: this.pricing.modifier,
    totalPrice: Math.round(totalPrice * 100) / 100, // Round to 2 decimal places
    currency: parkingLot.pricing.currency
  };
};

// Method to update sensor status
parkingSpotSchema.methods.updateSensorStatus = async function(occupied) {
  this.sensors.lastSensorUpdate = new Date();
  
  const newStatus = occupied ? 'occupied' : 'available';
  if (this.status !== newStatus && ['available', 'occupied'].includes(this.status)) {
    this.status = newStatus;
    if (occupied) {
      this.lastOccupied = new Date();
    }
    await this.save();
  }
};

// Static method to find available spots in a parking lot
parkingSpotSchema.statics.findAvailable = function(parkingLotId, filters = {}) {
  const query = {
    parkingLot: parkingLotId,
    status: 'available',
    ...filters
  };
  
  return this.find(query).populate('parkingLot', 'name pricing');
};

// Static method to find spots by type
parkingSpotSchema.statics.findByType = function(parkingLotId, spotType) {
  return this.find({
    parkingLot: parkingLotId,
    type: spotType,
    status: 'available'
  });
};

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
