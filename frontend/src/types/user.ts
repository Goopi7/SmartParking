export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'user' | 'owner' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  isVerified: boolean;
  profileImage?: string;
  vehicleInfo: VehicleInfo[];
  preferences: UserPreferences;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface VehicleInfo {
  licensePlate: string;
  make?: string;
  model?: string;
  color?: string;
  year?: number;
  isDefault: boolean;
}

export interface UserPreferences {
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  language: string;
  timezone: string;
}
