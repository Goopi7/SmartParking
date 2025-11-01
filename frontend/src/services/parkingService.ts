import api, { ApiResponse } from './authService';
import { ParkingLot, ParkingSpot, Booking, SearchFilters, SearchResult } from '../types/parking';
import { mockParkingService } from './mockParkingService';

// Use mock service for demo purposes
// In production, replace this with real API calls
export const parkingService = mockParkingService;

// Original service implementation (commented out)
const realParkingService = {
  // Search parking lots
  searchParkingLots: async (filters: SearchFilters, page: number = 1, limit: number = 10): Promise<ApiResponse<SearchResult>> => {
    const response = await api.post('/parking/search', { ...filters, page, limit });
    return response.data;
  },

  // Get parking lot by ID
  getParkingLotById: async (id: string): Promise<ApiResponse<ParkingLot>> => {
    const response = await api.get(`/parking/lots/${id}`);
    return response.data;
  },

  // Get popular parking lots
  getPopularParkingLots: async (limit: number = 8): Promise<ApiResponse<ParkingLot[]>> => {
    const response = await api.get(`/parking/lots/popular?limit=${limit}`);
    return response.data;
  },

  // Get nearby parking lots
  getNearbyParkingLots: async (latitude: number, longitude: number, radius: number = 5): Promise<ApiResponse<ParkingLot[]>> => {
    const response = await api.get(`/parking/lots/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}`);
    return response.data;
  },

  // Get available spots for a parking lot
  getAvailableSpots: async (parkingLotId: string, startTime: Date, endTime: Date): Promise<ApiResponse<ParkingSpot[]>> => {
    const response = await api.post(`/parking/lots/${parkingLotId}/available-spots`, {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    });
    return response.data;
  },

  // Create booking
  createBooking: async (bookingData: Partial<Booking>): Promise<ApiResponse<Booking>> => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  // Get user bookings
  getUserBookings: async (status?: string): Promise<ApiResponse<Booking[]>> => {
    const params = status ? `?status=${status}` : '';
    const response = await api.get(`/bookings${params}`);
    return response.data;
  },

  // Get booking by ID
  getBookingById: async (id: string): Promise<ApiResponse<Booking>> => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // Update booking
  updateBooking: async (id: string, updates: Partial<Booking>): Promise<ApiResponse<Booking>> => {
    const response = await api.put(`/bookings/${id}`, updates);
    return response.data;
  },

  // Cancel booking
  cancelBooking: async (id: string, reason?: string): Promise<ApiResponse> => {
    const response = await api.patch(`/bookings/${id}/cancel`, { reason });
    return response.data;
  },

  // Extend booking
  extendBooking: async (id: string, newEndTime: Date): Promise<ApiResponse<Booking>> => {
    const response = await api.patch(`/bookings/${id}/extend`, { 
      newEndTime: newEndTime.toISOString() 
    });
    return response.data;
  },

  // Check in to parking
  checkIn: async (bookingId: string): Promise<ApiResponse> => {
    const response = await api.patch(`/bookings/${bookingId}/checkin`);
    return response.data;
  },

  // Check out of parking
  checkOut: async (bookingId: string): Promise<ApiResponse> => {
    const response = await api.patch(`/bookings/${bookingId}/checkout`);
    return response.data;
  },

  // Get booking statistics for dashboard
  getBookingStats: async (): Promise<ApiResponse<{
    totalBookings: number;
    activeBookings: number;
    completedBookings: number;
    totalSpent: number;
    upcomingBookings: Booking[];
  }>> => {
    const response = await api.get('/bookings/stats');
    return response.data;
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
    const response = await api.post(`/parking/lots/${parkingLotId}/calculate-cost`, {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    });
    return response.data;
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
      const response = await api.get(`/admin/parking-lots?page=${page}&limit=${limit}`);
      return response.data;
    },

    // Create parking lot
    createParkingLot: async (data: Partial<ParkingLot>): Promise<ApiResponse<ParkingLot>> => {
      const response = await api.post('/admin/parking-lots', data);
      return response.data;
    },

    // Update parking lot
    updateParkingLot: async (id: string, data: Partial<ParkingLot>): Promise<ApiResponse<ParkingLot>> => {
      const response = await api.put(`/admin/parking-lots/${id}`, data);
      return response.data;
    },

    // Delete parking lot
    deleteParkingLot: async (id: string): Promise<ApiResponse> => {
      const response = await api.delete(`/admin/parking-lots/${id}`);
      return response.data;
    },

    // Get all bookings
    getAllBookings: async (page: number = 1, limit: number = 20): Promise<ApiResponse<{
      bookings: Booking[];
      total: number;
      page: number;
      limit: number;
    }>> => {
      const response = await api.get(`/admin/bookings?page=${page}&limit=${limit}`);
      return response.data;
    },

    // Get dashboard statistics
    getDashboardStats: async (): Promise<ApiResponse<{
      totalUsers: number;
      totalParkingLots: number;
      totalBookings: number;
      totalRevenue: number;
      activeBookings: number;
      recentBookings: Booking[];
    }>> => {
      const response = await api.get('/admin/dashboard-stats');
      return response.data;
    },
  }
};

export default parkingService;
