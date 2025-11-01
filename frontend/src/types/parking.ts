export interface ParkingLot {
  id: string;
  name: string;
  description: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  capacity: {
    total: number;
    available: number;
    reserved: number;
  };
  pricing: {
    hourly: number;
    daily: number;
    monthly: number;
    currency: string;
  };
  features: string[]; // ['covered', 'security', 'ev-charging', 'handicap-accessible', '24/7']
  operatingHours: {
    [key: string]: { // 'monday', 'tuesday', etc.
      open: string; // '08:00'
      close: string; // '20:00'
      is24Hours: boolean;
      isClosed: boolean;
    };
  };
  images: string[];
  rating: {
    average: number;
    count: number;
  };
  status: 'active' | 'inactive' | 'maintenance';
  createdAt: Date;
  updatedAt: Date;
}

export interface ParkingSpot {
  id: string;
  parkingLotId: string;
  spotNumber: string;
  type: 'standard' | 'compact' | 'handicap' | 'ev-charging' | 'premium';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  location: {
    floor: string;
    section: string;
    coordinates?: {
      x: number;
      y: number;
    };
  };
}

export interface Booking {
  id: string;
  userId: string;
  parkingLotId: string;
  parkingSpotId?: string;
  vehicleInfo: {
    licensePlate: string;
    make?: string;
    model?: string;
    color?: string;
  };
  bookingDetails: {
    startTime: Date;
    endTime: Date;
    duration: number; // in minutes
    actualStartTime?: Date;
    actualEndTime?: Date;
  };
  pricing: {
    baseAmount: number;
    taxes: number;
    fees: number;
    discounts: number;
    totalAmount: number;
    currency: string;
  };
  payment: {
    method: 'card' | 'paypal' | 'apple_pay' | 'google_pay';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    paidAt?: Date;
  };
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'expired';
  confirmationCode: string;
  qrCode?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchFilters {
  location?: {
    address?: string;
    radius?: number; // in km
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  dateTime: {
    startDate: Date;
    startTime: string;
    duration: number; // in hours
  };
  priceRange?: {
    min: number;
    max: number;
  };
  features?: string[];
  sortBy?: 'price' | 'distance' | 'rating' | 'availability';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  parkingLots: ParkingLot[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
