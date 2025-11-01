const mongoose = require('mongoose');

const parkingLotSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Parking lot name is required'],
    trim: true,
    maxLength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxLength: [500, 'Description cannot exceed 500 characters']
  },
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Zip code is required']
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      default: 'USA'
    }
  },
  coordinates: {
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Parking lot must have an owner']
  },
  capacity: {
    total: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    available: {
      type: Number,
      default: function() { return this.capacity.total; }
    },
    occupied: {
      type: Number,
      default: 0
    },
    reserved: {
      type: Number,
      default: 0
    }
  },
  pricing: {
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [0, 'Hourly rate cannot be negative']
    },
    dailyRate: {
      type: Number,
      min: [0, 'Daily rate cannot be negative']
    },
    monthlyRate: {
      type: Number,
      min: [0, 'Monthly rate cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
    }
  },
  operatingHours: {
    monday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    tuesday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    wednesday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    thursday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    friday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    saturday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    sunday: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    }
  },
  amenities: [{
    type: String,
    enum: [
      'Security Cameras',
      'Lighting',
      'Covered Parking',
      'EV Charging',
      'Disability Access',
      'Car Wash',
      'Valet Service',
      'Restrooms',
      'ATM',
      'WiFi'
    ]
  }],
  rules: [{
    type: String
  }],
  images: [{
    url: String,
    description: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  contactInfo: {
    phone: String,
    email: String,
    website: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'full'],
    default: 'active'
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  settings: {
    allowReservations: {
      type: Boolean,
      default: true
    },
    maxReservationHours: {
      type: Number,
      default: 24
    },
    autoAssignSpots: {
      type: Boolean,
      default: true
    },
    requireVerification: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full address
parkingLotSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}, ${this.address.country}`;
});

// Virtual for occupancy rate
parkingLotSchema.virtual('occupancyRate').get(function() {
  return this.capacity.total > 0 ? 
    Math.round((this.capacity.occupied / this.capacity.total) * 100) : 0;
});

// Virtual for availability rate
parkingLotSchema.virtual('availabilityRate').get(function() {
  return this.capacity.total > 0 ? 
    Math.round((this.capacity.available / this.capacity.total) * 100) : 0;
});

// Indexes for efficient querying
parkingLotSchema.index({ owner: 1 });
parkingLotSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });
parkingLotSchema.index({ status: 1 });
parkingLotSchema.index({ 'address.city': 1, 'address.state': 1 });

// Pre-save middleware to ensure capacity consistency
parkingLotSchema.pre('save', function(next) {
  if (this.capacity.occupied + this.capacity.available !== this.capacity.total) {
    this.capacity.available = this.capacity.total - this.capacity.occupied - this.capacity.reserved;
  }
  next();
});

// Method to check if parking lot is open
parkingLotSchema.methods.isOpen = function(day = null, time = null) {
  const currentDay = day || new Date().toLocaleLowerCase().substring(0, 3);
  const currentTime = time || new Date().toTimeString().substring(0, 5);
  
  const daySchedule = this.operatingHours[currentDay];
  if (!daySchedule) return false;
  
  if (daySchedule.is24Hours) return true;
  
  return currentTime >= daySchedule.open && currentTime <= daySchedule.close;
};

// Method to update capacity
parkingLotSchema.methods.updateCapacity = async function(occupied, reserved = 0) {
  this.capacity.occupied = occupied;
  this.capacity.reserved = reserved;
  this.capacity.available = this.capacity.total - occupied - reserved;
  
  // Update status based on availability
  if (this.capacity.available === 0) {
    this.status = 'full';
  } else if (this.status === 'full' && this.capacity.available > 0) {
    this.status = 'active';
  }
  
  return this.save();
};

// Static method to find nearby parking lots
parkingLotSchema.statics.findNearby = function(latitude, longitude, maxDistance = 10) {
  return this.find({
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance * 1000 // Convert km to meters
      }
    },
    status: 'active'
  });
};

module.exports = mongoose.model('ParkingLot', parkingLotSchema);
