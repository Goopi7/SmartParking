import { User } from '../types/user';
import { ApiResponse, LoginCredentials, RegisterData } from './authService';
import { mockUsers } from '../data/mockUsers';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Demo credentials
const DEMO_CREDENTIALS = [
  { email: 'user@demo.com', password: 'password123', userId: 'user1' },
  { email: 'admin@demo.com', password: 'password123', userId: 'admin1' },
  { email: 'owner@demo.com', password: 'password123', userId: 'owner1' }
];

export const mockAuthService = {
  // Set auth token (mock implementation)
  setAuthToken: (token: string) => {
    // In a real app, this would set the token in axios defaults
    localStorage.setItem('auth_token', token);
  },

  // Remove auth token
  removeAuthToken: () => {
    localStorage.removeItem('auth_token');
  },

  // Login
  login: async (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    await delay(1000);
    
    const demoUser = DEMO_CREDENTIALS.find(
      cred => cred.email === credentials.email && cred.password === credentials.password
    );
    
    if (!demoUser) {
      throw {
        response: {
          data: {
            error: 'Invalid email or password. Try: user@demo.com / password123'
          }
        }
      };
    }
    
    const user = mockUsers.find(u => u.id === demoUser.userId);
    if (!user) {
      throw {
        response: {
          data: {
            error: 'User not found'
          }
        }
      };
    }
    
    const token = `demo_token_${Date.now()}`;
    
    return {
      success: true,
      data: {
        user,
        token
      }
    };
  },

  // Register
  register: async (userData: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> => {
    await delay(1200);
    
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      throw {
        response: {
          data: {
            error: 'An account with this email already exists'
          }
        }
      };
    }
    
    const newUser: User = {
      id: `user_${Date.now()}`,
      firstName: userData.firstName,
      lastName: userData.lastName,
      fullName: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      phone: userData.phone,
      role: userData.role || 'user',
      status: 'active',
      isVerified: true,
      vehicleInfo: [],
      preferences: {
        notifications: {
          email: true,
          sms: true,
          push: true
        },
        language: 'en',
        timezone: 'America/New_York'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Add to mock users array
    mockUsers.push(newUser);
    
    const token = `demo_token_${Date.now()}`;
    
    return {
      success: true,
      data: {
        user: newUser,
        token
      }
    };
  },

  // Verify token
  verifyToken: async (): Promise<ApiResponse<{ user: User }>> => {
    await delay(500);
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw {
        response: {
          data: {
            error: 'No token provided'
          }
        }
      };
    }
    
    // For demo, return the first user (you could parse the token to get user ID)
    const user = mockUsers[0];
    
    return {
      success: true,
      data: {
        user
      }
    };
  },

  // Get profile
  getProfile: async (): Promise<ApiResponse<{ user: User }>> => {
    await delay(400);
    
    const user = mockUsers[0]; // Demo user
    
    return {
      success: true,
      data: {
        user
      }
    };
  },

  // Update profile
  updateProfile: async (userData: Partial<User>): Promise<ApiResponse<{ user: User }>> => {
    await delay(800);
    
    // Update the first user (demo)
    const userIndex = 0;
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...userData, updatedAt: new Date() };
    
    return {
      success: true,
      data: {
        user: mockUsers[userIndex]
      }
    };
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string): Promise<ApiResponse> => {
    await delay(600);
    
    // In a real app, you would verify the current password
    if (currentPassword !== 'password123') {
      throw {
        response: {
          data: {
            error: 'Current password is incorrect'
          }
        }
      };
    }
    
    return {
      success: true,
      data: {
        message: 'Password changed successfully'
      }
    };
  },

  // Add vehicle
  addVehicle: async (vehicleData: any): Promise<ApiResponse> => {
    await delay(500);
    
    const user = mockUsers[0]; // Demo user
    user.vehicleInfo.push({
      licensePlate: vehicleData.licensePlate,
      make: vehicleData.make,
      model: vehicleData.model,
      color: vehicleData.color,
      year: vehicleData.year,
      isDefault: user.vehicleInfo.length === 0 // First vehicle is default
    });
    
    return {
      success: true,
      data: {
        message: 'Vehicle added successfully'
      }
    };
  },

  // Remove vehicle
  removeVehicle: async (licensePlate: string): Promise<ApiResponse> => {
    await delay(400);
    
    const user = mockUsers[0]; // Demo user
    user.vehicleInfo = user.vehicleInfo.filter(vehicle => vehicle.licensePlate !== licensePlate);
    
    return {
      success: true,
      data: {
        message: 'Vehicle removed successfully'
      }
    };
  }
};
