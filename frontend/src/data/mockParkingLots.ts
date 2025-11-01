import { ParkingLot, Booking } from '../types/parking';

export const mockParkingLots: ParkingLot[] = [
  {
    id: '1',
    name: 'Hi-Tech City Plaza Parking',
    description: 'Premium parking facility in the heart of Hyderabad\'s IT corridor with 24/7 security and covered parking spaces.',
    address: {
      street: 'Road No. 2, Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500034',
      country: 'India',
      coordinates: {
        latitude: 17.4239,
        longitude: 78.4738
      }
    },
    owner: {
      id: 'owner1',
      name: 'Hi-Tech Parking Solutions',
      email: 'contact@hitechparking.in',
      phone: '+91 40-2345-6789'
    },
    capacity: {
      total: 200,
      available: 45,
      reserved: 15
    },
    pricing: {
      hourly: 50.00,
      daily: 200.00,
      monthly: 3000.00,
      currency: 'INR'
    },
    features: ['covered', 'security', 'ev-charging', 'handicap-accessible', '24/7'],
    operatingHours: {
      monday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      tuesday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      wednesday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      thursday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      friday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      saturday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      sunday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 4.5,
      count: 127
    },
    status: 'active',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-12-01')
  },
  {
    id: '2',
    name: 'RGIA Airport Parking',
    description: 'Convenient airport parking with shuttle service at Rajiv Gandhi International Airport. Perfect for travelers with long-term parking options.',
    address: {
      street: 'Shamshabad Airport Road',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '501218',
      country: 'India',
      coordinates: {
        latitude: 17.2403,
        longitude: 78.4294
      }
    },
    owner: {
      id: 'owner2',
      name: 'RGIA Parking Services',
      email: 'info@rgiaaparking.in',
      phone: '+91 40-6678-2999'
    },
    capacity: {
      total: 500,
      available: 120,
      reserved: 50
    },
    pricing: {
      hourly: 40.00,
      daily: 150.00,
      monthly: 2500.00,
      currency: 'INR'
    },
    features: ['security', 'shuttle', 'wash', '24/7'],
    operatingHours: {
      monday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      tuesday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      wednesday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      thursday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      friday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      saturday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false },
      sunday: { open: '00:00', close: '23:59', is24Hours: true, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 4.2,
      count: 89
    },
    status: 'active',
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-11-28')
  },
  {
    id: '3',
    name: 'Osmania University Parking',
    description: 'Student-friendly parking near Osmania University campus with affordable rates and monthly passes available.',
    address: {
      street: 'University Road, Amberpet',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500007',
      country: 'India',
      coordinates: {
        latitude: 17.4126,
        longitude: 78.5298
      }
    },
    owner: {
      id: 'owner3',
      name: 'Campus Parking Solutions',
      email: 'parking@ouparking.in',
      phone: '+91 40-2709-8765'
    },
    capacity: {
      total: 150,
      available: 25,
      reserved: 10
    },
    pricing: {
      hourly: 25.00,
      daily: 100.00,
      monthly: 1500.00,
      currency: 'INR'
    },
    features: ['covered', 'security', 'handicap-accessible'],
    operatingHours: {
      monday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      tuesday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      wednesday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      thursday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      friday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      saturday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      sunday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 3.9,
      count: 64
    },
    status: 'active',
    createdAt: new Date('2024-03-20'),
    updatedAt: new Date('2024-11-25')
  },
  {
    id: '4',
    name: 'Apollo Hospital Parking',
    description: 'Convenient parking for Apollo Hospital visitors and staff with validation available at participating locations.',
    address: {
      street: 'Film Nagar, Jubilee Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500033',
      country: 'India',
      coordinates: {
        latitude: 17.4321,
        longitude: 78.4059
      }
    },
    owner: {
      id: 'owner4',
      name: 'Apollo Healthcare Parking',
      email: 'parking@apollohyd.com',
      phone: '+91 40-2355-1066'
    },
    capacity: {
      total: 300,
      available: 75,
      reserved: 25
    },
    pricing: {
      hourly: 35.00,
      daily: 180.00,
      monthly: 2800.00,
      currency: 'INR'
    },
    features: ['covered', 'handicap-accessible', 'valet', 'security'],
    operatingHours: {
      monday: { open: '05:00', close: '23:00', is24Hours: false, isClosed: false },
      tuesday: { open: '05:00', close: '23:00', is24Hours: false, isClosed: false },
      wednesday: { open: '05:00', close: '23:00', is24Hours: false, isClosed: false },
      thursday: { open: '05:00', close: '23:00', is24Hours: false, isClosed: false },
      friday: { open: '05:00', close: '23:00', is24Hours: false, isClosed: false },
      saturday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false },
      sunday: { open: '06:00', close: '22:00', is24Hours: false, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 4.1,
      count: 156
    },
    status: 'active',
    createdAt: new Date('2024-04-05'),
    updatedAt: new Date('2024-12-02')
  },
  {
    id: '5',
    name: 'GVK One Mall Parking',
    description: 'Multi-level parking garage at GVK One Mall Banjara Hills with easy access to major retail stores and restaurants.',
    address: {
      street: 'Road No. 1, Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500034',
      country: 'India',
      coordinates: {
        latitude: 17.4239,
        longitude: 78.4677
      }
    },
    owner: {
      id: 'owner5',
      name: 'GVK Mall Parking Services',
      email: 'parking@gvkmall.in',
      phone: '+91 40-4033-3333'
    },
    capacity: {
      total: 400,
      available: 95,
      reserved: 30
    },
    pricing: {
      hourly: 30.00,
      daily: 120.00,
      monthly: 2200.00,
      currency: 'INR'
    },
    features: ['covered', 'ev-charging', 'security', 'handicap-accessible'],
    operatingHours: {
      monday: { open: '07:00', close: '23:00', is24Hours: false, isClosed: false },
      tuesday: { open: '07:00', close: '23:00', is24Hours: false, isClosed: false },
      wednesday: { open: '07:00', close: '23:00', is24Hours: false, isClosed: false },
      thursday: { open: '07:00', close: '23:00', is24Hours: false, isClosed: false },
      friday: { open: '07:00', close: '24:00', is24Hours: false, isClosed: false },
      saturday: { open: '07:00', close: '24:00', is24Hours: false, isClosed: false },
      sunday: { open: '09:00', close: '22:00', is24Hours: false, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 4.3,
      count: 98
    },
    status: 'active',
    createdAt: new Date('2024-05-12'),
    updatedAt: new Date('2024-11-30')
  },
  {
    id: '6',
    name: 'Hussain Sagar Lakefront Parking',
    description: 'Scenic parking facility with beautiful lake views near Tank Bund. Premium location for events and leisure activities.',
    address: {
      street: 'Tank Bund Road, Khairatabad',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500004',
      country: 'India',
      coordinates: {
        latitude: 17.4126,
        longitude: 78.4745
      }
    },
    owner: {
      id: 'owner6',
      name: 'Lakefront Properties Pvt Ltd',
      email: 'parking@lakefronthyd.in',
      phone: '+91 40-2323-4567'
    },
    capacity: {
      total: 100,
      available: 15,
      reserved: 8
    },
    pricing: {
      hourly: 60.00,
      daily: 250.00,
      monthly: 4500.00,
      currency: 'INR'
    },
    features: ['security', 'valet', 'handicap-accessible'],
    operatingHours: {
      monday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      tuesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      wednesday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      thursday: { open: '08:00', close: '20:00', is24Hours: false, isClosed: false },
      friday: { open: '08:00', close: '22:00', is24Hours: false, isClosed: false },
      saturday: { open: '08:00', close: '22:00', is24Hours: false, isClosed: false },
      sunday: { open: '09:00', close: '20:00', is24Hours: false, isClosed: false }
    },
    images: [
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop'
    ],
    rating: {
      average: 4.7,
      count: 43
    },
    status: 'active',
    createdAt: new Date('2024-06-08'),
    updatedAt: new Date('2024-12-03')
  }
];

// Mock bookings data
export const mockBookings: Booking[] = [
  {
    id: 'booking1',
    userId: 'user1',
    parkingLotId: '1',
    vehicleInfo: {
      licensePlate: 'ABC-123',
      make: 'Toyota',
      model: 'Camry',
      color: 'Blue'
    },
    bookingDetails: {
      startTime: new Date('2024-12-10T09:00:00'),
      endTime: new Date('2024-12-10T17:00:00'),
      duration: 480 // 8 hours in minutes
    },
    pricing: {
      baseAmount: 400.00,
      taxes: 72.00,
      fees: 28.00,
      discounts: 0,
      totalAmount: 500.00,
      currency: 'INR'
    },
    payment: {
      method: 'card',
      status: 'completed',
      transactionId: 'txn_123456',
      paidAt: new Date('2024-12-09T15:30:00')
    },
    status: 'confirmed',
    confirmationCode: 'PK001234',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PK001234',
    notes: 'Business meeting downtown',
    createdAt: new Date('2024-12-09T15:30:00'),
    updatedAt: new Date('2024-12-09T15:30:00')
  },
  {
    id: 'booking2',
    userId: 'user1',
    parkingLotId: '3',
    vehicleInfo: {
      licensePlate: 'ABC-123',
      make: 'Toyota',
      model: 'Camry',
      color: 'Blue'
    },
    bookingDetails: {
      startTime: new Date('2024-12-08T10:00:00'),
      endTime: new Date('2024-12-08T14:00:00'),
      duration: 240, // 4 hours in minutes
      actualStartTime: new Date('2024-12-08T10:15:00'),
      actualEndTime: new Date('2024-12-08T13:45:00')
    },
    pricing: {
      baseAmount: 100.00,
      taxes: 18.00,
      fees: 12.00,
      discounts: 0,
      totalAmount: 130.00,
      currency: 'INR'
    },
    payment: {
      method: 'paypal',
      status: 'completed',
      transactionId: 'txn_234567',
      paidAt: new Date('2024-12-07T20:15:00')
    },
    status: 'completed',
    confirmationCode: 'PK002345',
    notes: 'Campus visit',
    createdAt: new Date('2024-12-07T20:15:00'),
    updatedAt: new Date('2024-12-08T13:45:00')
  }
];

// Mock admin dashboard stats
export const mockAdminStats = {
  totalUsers: 1247,
  totalParkingLots: 6,
  totalBookings: 3894,
  totalRevenue: 8945678.50, // In INR
  activeBookings: 23,
  recentBookings: mockBookings
};

// Mock user dashboard stats
export const mockUserStats = {
  totalBookings: 15,
  activeBookings: 1,
  completedBookings: 12,
  totalSpent: 32450.00, // In INR
  upcomingBookings: [mockBookings[0]]
};
