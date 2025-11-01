# E-Parking System

A comprehensive parking management system built with Express.js backend and React.js frontend.

## Features

- **User Management**: Registration, login, and profile management
- **Parking Spot Management**: Real-time availability tracking
- **Booking System**: Advanced reservation with time slots
- **Payment Integration**: Secure payment processing
- **Admin Dashboard**: Management portal for parking lot owners
- **Real-time Updates**: Live parking spot status updates
- **Analytics**: Usage statistics and reporting

## Architecture

### Backend (Express.js)
- RESTful API design
- MongoDB database with Mongoose ODM
- JWT authentication
- CORS enabled
- Input validation and sanitization
- Error handling middleware

### Frontend (React.js)
- Modern React with hooks
- Material-UI for consistent design
- Axios for API communication
- React Router for navigation
- Context API for state management

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd parking-system
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

4. Set up environment variables
- Copy `.env.example` to `.env` in the backend directory
- Update the configuration values

5. Start the development servers
```bash
# Backend (from backend directory)
npm run dev

# Frontend (from frontend directory)
npm start
```

## API Documentation

The API endpoints are available at `http://localhost:5000/api/`

### Auth Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Parking Endpoints
- `GET /api/parking/spots` - Get all parking spots
- `POST /api/parking/book` - Book a parking spot
- `GET /api/parking/mybookings` - Get user bookings

### Admin Endpoints
- `GET /api/admin/dashboard` - Dashboard statistics
- `POST /api/admin/spots` - Create parking spots
- `PUT /api/admin/spots/:id` - Update parking spot

## Project Structure

```
parking-system/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   └── utils/
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
