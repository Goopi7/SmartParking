import { User } from '../types/user';

export const mockUsers: User[] = [
  {
    id: 'user1',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
    email: 'user@demo.com',
    phone: '(555) 123-4567',
    role: 'user',
    status: 'active',
    isVerified: true,
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    vehicleInfo: [
      {
        licensePlate: 'ABC-123',
        make: 'Toyota',
        model: 'Camry',
        color: 'Blue',
        year: 2020,
        isDefault: true
      },
      {
        licensePlate: 'XYZ-789',
        make: 'Honda',
        model: 'Civic',
        color: 'White',
        year: 2019,
        isDefault: false
      }
    ],
    preferences: {
      notifications: {
        email: true,
        sms: true,
        push: true
      },
      language: 'en',
      timezone: 'America/New_York'
    },
    lastLogin: new Date('2024-12-09T10:30:00'),
    createdAt: new Date('2024-01-15T08:00:00'),
    updatedAt: new Date('2024-12-09T10:30:00')
  },
  {
    id: 'admin1',
    firstName: 'Admin',
    lastName: 'User',
    fullName: 'Admin User',
    email: 'admin@demo.com',
    phone: '(555) 987-6543',
    role: 'admin',
    status: 'active',
    isVerified: true,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    vehicleInfo: [
      {
        licensePlate: 'ADM-001',
        make: 'Tesla',
        model: 'Model S',
        color: 'Black',
        year: 2023,
        isDefault: true
      }
    ],
    preferences: {
      notifications: {
        email: true,
        sms: false,
        push: true
      },
      language: 'en',
      timezone: 'America/New_York'
    },
    lastLogin: new Date('2024-12-09T09:15:00'),
    createdAt: new Date('2024-01-01T00:00:00'),
    updatedAt: new Date('2024-12-09T09:15:00')
  },
  {
    id: 'owner1',
    firstName: 'Jane',
    lastName: 'Smith',
    fullName: 'Jane Smith',
    email: 'owner@demo.com',
    phone: '(555) 456-7890',
    role: 'owner',
    status: 'active',
    isVerified: true,
    profileImage: 'https://images.unsplash.com/photo-1494790108755-2616c7c2d8b5?w=150&h=150&fit=crop&crop=face',
    vehicleInfo: [
      {
        licensePlate: 'OWN-123',
        make: 'BMW',
        model: 'X5',
        color: 'Silver',
        year: 2022,
        isDefault: true
      }
    ],
    preferences: {
      notifications: {
        email: true,
        sms: true,
        push: false
      },
      language: 'en',
      timezone: 'America/New_York'
    },
    lastLogin: new Date('2024-12-08T16:45:00'),
    createdAt: new Date('2024-02-01T12:00:00'),
    updatedAt: new Date('2024-12-08T16:45:00')
  }
];

export const getDemoCredentials = () => [
  { email: 'user@demo.com', password: 'password123', role: 'user' },
  { email: 'admin@demo.com', password: 'password123', role: 'admin' },
  { email: 'owner@demo.com', password: 'password123', role: 'owner' }
];
