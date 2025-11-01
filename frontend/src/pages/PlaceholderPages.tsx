import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const createPlaceholderPage = (title: string, description: string) => {
  return () => (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Box textAlign="center">
        <Typography variant="h4" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body1">
          {description}
        </Typography>
      </Box>
    </Container>
  );
};

export const RegisterPage = createPlaceholderPage('Register', 'Registration form will be implemented here.');
export const DashboardPage = createPlaceholderPage('Dashboard', 'User dashboard will be implemented here.');
export const SearchPage = createPlaceholderPage('Search Parking', 'Parking search functionality will be implemented here.');
export const ParkingLotDetailsPage = createPlaceholderPage('Parking Lot Details', 'Parking lot details will be implemented here.');
export const BookingPage = createPlaceholderPage('Book Parking', 'Booking form will be implemented here.');
export const BookingsPage = createPlaceholderPage('My Bookings', 'User bookings list will be implemented here.');
export const ProfilePage = createPlaceholderPage('Profile', 'User profile page will be implemented here.');
export const AdminDashboardPage = createPlaceholderPage('Admin Dashboard', 'Admin dashboard will be implemented here.');
export const ParkingLotsManagementPage = createPlaceholderPage('Manage Parking Lots', 'Parking lots management will be implemented here.');
