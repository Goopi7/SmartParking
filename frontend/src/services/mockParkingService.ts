import { ApiResponse } from './authService';
import { ParkingLot, ParkingSpot, Booking, SearchFilters, SearchResult } from '../types/parking';
import { mockParkingLots, mockBookings, mockAdminStats, mockUserStats } from '../data/mockParkingLots';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generate mock parking spots
const generateMockSpots = (parkingLotId: string, startTime: Date, endTime: Date): ParkingSpot[] => {
  const spots: ParkingSpot[] = [];
  const availableCount = Math.floor(Math.random() * 20) + 10; // 10-30 available spots
  
  for (let i = 1; i <= availableCount; i++) {
    spots.push({
      id: `${parkingLotId}_spot_${i}`,
      parkingLotId,
      spotNumber: `A-${i.toString().padStart(3, '0')}`,
      type: ['standard', 'compact', 'handicap', 'ev-charging'][Math.floor(Math.random() * 4)] as any,
      status: 'available',
      location: {
        floor: Math.floor(Math.random() * 3) + 1 + 'F',
        section: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
        coordinates: {
          x: Math.random() * 100,
          y: Math.random() * 100
        }
      }
    });
  }
  
  return spots;
};

// Filter parking lots based on search criteria
const filterParkingLots = (lots: ParkingLot[], filters: SearchFilters): ParkingLot[] => {
  return lots.filter(lot => {
    // Location filter (simple city/state match)
    if (filters.location?.address) {
      const searchLocation = filters.location.address.toLowerCase();
      const lotLocation = `${lot.address.city} ${lot.address.state}`.toLowerCase();
      if (!lotLocation.includes(searchLocation) && !lot.name.toLowerCase().includes(searchLocation)) {
        return false;
      }
    }
    
    // Price range filter
    if (filters.priceRange) {
      if (lot.pricing.hourly < filters.priceRange.min || lot.pricing.hourly > filters.priceRange.max) {
        return false;
      }
    }
    
    // Features filter
    if (filters.features && filters.features.length > 0) {
      const hasAllFeatures = filters.features.every(feature => lot.features.includes(feature));
      if (!hasAllFeatures) {
        return false;
      }
    }
    
    return true;
  });
};

// Sort parking lots
const sortParkingLots = (lots: ParkingLot[], sortBy?: string, sortOrder: 'asc' | 'desc' = 'asc'): ParkingLot[] => {
  const sorted = [...lots].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'price':
        comparison = a.pricing.hourly - b.pricing.hourly;
        break;
      case 'rating':
        comparison = a.rating.average - b.rating.average;
        break;
      case 'availability':
        comparison = a.capacity.available - b.capacity.available;
        break;
      case 'distance':
      default:
        // Mock distance calculation (random for demo)
        comparison = Math.random() - 0.5;
        break;
    }
    
    return sortOrder === 'desc' ? -comparison : comparison;
  });
  
  return sorted;
};

export const mockParkingService = {
  // Search parking lots
  searchParkingLots: async (filters: SearchFilters, page: number = 1, limit: number = 10): Promise<ApiResponse<SearchResult>> => {
    await delay(800); // Simulate network delay
    
    let filteredLots = filterParkingLots(mockParkingLots, filters);
    filteredLots = sortParkingLots(filteredLots, filters.sortBy, filters.sortOrder);
    
    const start = (page - 1) * limit;
    const paginatedLots = filteredLots.slice(start, start + limit);
    
    return {
      success: true,
      data: {
        parkingLots: paginatedLots,
        total: filteredLots.length,
        page,
        limit,
        hasMore: start + limit < filteredLots.length
      }
    };
  },

  // Get parking lot by ID
  getParkingLotById: async (id: string): Promise<ApiResponse<ParkingLot>> => {
    await delay(500);
    
    const parkingLot = mockParkingLots.find(lot => lot.id === id);
    if (!parkingLot) {
      throw new Error('Parking lot not found');
    }
    
    return {
      success: true,
      data: parkingLot
    };
  },

  // Get popular parking lots
  getPopularParkingLots: async (limit: number = 8): Promise<ApiResponse<ParkingLot[]>> => {
    await delay(600);
    
    const sortedByRating = [...mockParkingLots]
      .sort((a, b) => b.rating.average - a.rating.average)
      .slice(0, limit);
    
    return {
      success: true,
      data: sortedByRating
    };
  },

  // Get nearby parking lots
  getNearbyParkingLots: async (latitude: number, longitude: number, radius: number = 5): Promise<ApiResponse<ParkingLot[]>> => {
    await delay(700);
    
    // For demo purposes, return a subset of parking lots
    const nearbyLots = mockParkingLots.slice(0, 4);
    
    return {
      success: true,
      data: nearbyLots
    };
  },

  // Get available spots for a parking lot
  getAvailableSpots: async (parkingLotId: string, startTime: Date, endTime: Date): Promise<ApiResponse<ParkingSpot[]>> => {
    await delay(400);
    
    const spots = generateMockSpots(parkingLotId, startTime, endTime);
    
    return {
      success: true,
      data: spots
    };
  },

  // Create booking
  createBooking: async (bookingData: Partial<Booking>): Promise<ApiResponse<Booking>> => {
    await delay(1000);
    
    const newBooking: Booking = {
      id: `booking_${Date.now()}`,
      userId: 'user1',
      parkingLotId: bookingData.parkingLotId || '1',
      vehicleInfo: bookingData.vehicleInfo || { licensePlate: 'UNKNOWN' },
      bookingDetails: bookingData.bookingDetails || {
        startTime: new Date(),
        endTime: new Date(),
        duration: 60
      },
      pricing: bookingData.pricing || {
        baseAmount: 10,
        taxes: 1,
        fees: 0.5,
        discounts: 0,
        totalAmount: 11.5,
        currency: 'USD'
      },
      payment: bookingData.payment || {
        method: 'card',
        status: 'pending'
      },
      status: 'pending',
      confirmationCode: `PK${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PK${Math.floor(Math.random() * 1000000)}`,
      notes: bookingData.notes,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Add to mock bookings array
    mockBookings.push(newBooking);
    
    return {
      success: true,
      data: newBooking
    };
  },

  // Get user bookings
  getUserBookings: async (status?: string): Promise<ApiResponse<Booking[]>> => {
    await delay(600);
    
    let filteredBookings = [...mockBookings];
    
    if (status) {
      filteredBookings = filteredBookings.filter(booking => booking.status === status);
    }
    
    return {
      success: true,
      data: filteredBookings
    };
  },

  // Get booking by ID
  getBookingById: async (id: string): Promise<ApiResponse<Booking>> => {
    await delay(400);
    
    const booking = mockBookings.find(b => b.id === id);
    if (!booking) {
      throw new Error('Booking not found');
    }
    
    return {
      success: true,
      data: booking
    };
  },

  // Update booking
  updateBooking: async (id: string, updates: Partial<Booking>): Promise<ApiResponse<Booking>> => {
    await delay(500);
    
    const bookingIndex = mockBookings.findIndex(b => b.id === id);
    if (bookingIndex === -1) {
      throw new Error('Booking not found');
    }
    
    mockBookings[bookingIndex] = { ...mockBookings[bookingIndex], ...updates, updatedAt: new Date() };
    
    return {
      success: true,
      data: mockBookings[bookingIndex]
    };
  },

  // Cancel booking
  cancelBooking: async (id: string, reason?: string): Promise<ApiResponse> => {
    await delay(600);
    
    const bookingIndex = mockBookings.findIndex(b => b.id === id);
    if (bookingIndex === -1) {
      throw new Error('Booking not found');
    }
    
    mockBookings[bookingIndex].status = 'cancelled';
    mockBookings[bookingIndex].notes = reason ? `Cancelled: ${reason}` : 'Cancelled by user';
    mockBookings[bookingIndex].updatedAt = new Date();
    
    return {
      success: true,
      data: { message: 'Booking cancelled successfully' }
    };
  },

  // Extend booking
  extendBooking: async (id: string, newEndTime: Date): Promise<ApiResponse<Booking>> => {
    await delay(500);
    
    const bookingIndex = mockBookings.findIndex(b => b.id === id);
    if (bookingIndex === -1) {
      throw new Error('Booking not found');
    }
    
    mockBookings[bookingIndex].bookingDetails.endTime = newEndTime;
    mockBookings[bookingIndex].updatedAt = new Date();
    
    return {
      success: true,
      data: mockBookings[bookingIndex]
    };
  },

  // Check in to parking
  checkIn: async (bookingId: string): Promise<ApiResponse> => {
    await delay(400);
    
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      throw new Error('Booking not found');
    }
    
    mockBookings[bookingIndex].status = 'active';
    mockBookings[bookingIndex].bookingDetails.actualStartTime = new Date();
    mockBookings[bookingIndex].updatedAt = new Date();
    
    return {
      success: true,
      data: { message: 'Checked in successfully' }
    };
  },

  // Check out of parking
  checkOut: async (bookingId: string): Promise<ApiResponse> => {
    await delay(400);
    
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      throw new Error('Booking not found');
    }
    
    mockBookings[bookingIndex].status = 'completed';
    mockBookings[bookingIndex].bookingDetails.actualEndTime = new Date();
    mockBookings[bookingIndex].updatedAt = new Date();
    
    return {
      success: true,
      data: { message: 'Checked out successfully' }
    };
  },

  // Get booking statistics for dashboard
  getBookingStats: async (): Promise<ApiResponse<typeof mockUserStats>> => {
    await delay(700);
    
    return {
      success: true,
      data: mockUserStats
    };
  },

  // Calculate booking cost
  calculateCost: async (parkingLotId: string, startTime: Date, endTime: Date): Promise<ApiResponse<{
    baseAmount: number;
    taxes: number;
    fees: number;
    discounts: number;
    totalAmount: number;
    currency: string;
  }>> => {
    await delay(300);
    
    const parkingLot = mockParkingLots.find(lot => lot.id === parkingLotId);
    if (!parkingLot) {
      throw new Error('Parking lot not found');
    }
    
    const hours = Math.ceil((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));
    const baseAmount = hours * parkingLot.pricing.hourly;
    const taxes = baseAmount * 0.1; // 10% tax
    const fees = 2.5; // Flat processing fee
    const discounts = 0;
    const totalAmount = baseAmount + taxes + fees - discounts;
    
    return {
      success: true,
      data: {
        baseAmount,
        taxes,
        fees,
        discounts,
        totalAmount,
        currency: 'USD'
      }
    };
  },

  // Admin functions
  admin: {
    // Get all parking lots
    getAllParkingLots: async (page: number = 1, limit: number = 20): Promise<ApiResponse<{
      parkingLots: ParkingLot[];
      total: number;
      page: number;
      limit: number;
    }>> => {
      await delay(800);
      
      const start = (page - 1) * limit;
      const paginatedLots = mockParkingLots.slice(start, start + limit);
      
      return {
        success: true,
        data: {
          parkingLots: paginatedLots,
          total: mockParkingLots.length,
          page,
          limit
        }
      };
    },

    // Create parking lot
    createParkingLot: async (data: Partial<ParkingLot>): Promise<ApiResponse<ParkingLot>> => {
      await delay(1000);
      
      const newParkingLot: ParkingLot = {
        id: `lot_${Date.now()}`,
        name: data.name || 'New Parking Lot',
        description: data.description || '',
        address: data.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'USA',
          coordinates: { latitude: 0, longitude: 0 }
        },
        owner: {
          id: 'owner_new',
          name: 'New Owner',
          email: 'owner@example.com',
          phone: '(555) 000-0000'
        },
        capacity: data.capacity || { total: 100, available: 100, reserved: 0 },
        pricing: data.pricing || { hourly: 5, daily: 25, monthly: 150, currency: 'USD' },
        features: data.features || [],
        operatingHours: data.operatingHours || {
          monday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
          tuesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
          wednesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
          thursday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
          friday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
          saturday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false },
          sunday: { open: '09:00', close: '18:00', is24Hours: false, isClosed: false }
        },
        images: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop'],
        rating: { average: 0, count: 0 },
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockParkingLots.push(newParkingLot);
      
      return {
        success: true,
        data: newParkingLot
      };
    },

    // Update parking lot
    updateParkingLot: async (id: string, data: Partial<ParkingLot>): Promise<ApiResponse<ParkingLot>> => {
      await delay(800);
      
      const index = mockParkingLots.findIndex(lot => lot.id === id);
      if (index === -1) {
        throw new Error('Parking lot not found');
      }
      
      mockParkingLots[index] = { ...mockParkingLots[index], ...data, updatedAt: new Date() };
      
      return {
        success: true,
        data: mockParkingLots[index]
      };
    },

    // Delete parking lot
    deleteParkingLot: async (id: string): Promise<ApiResponse> => {
      await delay(600);
      
      const index = mockParkingLots.findIndex(lot => lot.id === id);
      if (index === -1) {
        throw new Error('Parking lot not found');
      }
      
      mockParkingLots.splice(index, 1);
      
      return {
        success: true,
        data: { message: 'Parking lot deleted successfully' }
      };
    },

    // Get all bookings
    getAllBookings: async (page: number = 1, limit: number = 20): Promise<ApiResponse<{
      bookings: Booking[];
      total: number;
      page: number;
      limit: number;
    }>> => {
      await delay(800);
      
      const start = (page - 1) * limit;
      const paginatedBookings = mockBookings.slice(start, start + limit);
      
      return {
        success: true,
        data: {
          bookings: paginatedBookings,
          total: mockBookings.length,
          page,
          limit
        }
      };
    },

    // Get dashboard statistics
    getDashboardStats: async (): Promise<ApiResponse<typeof mockAdminStats>> => {
      await delay(900);
      
      return {
        success: true,
        data: mockAdminStats
      };
    },
  }
};

export default mockParkingService;
