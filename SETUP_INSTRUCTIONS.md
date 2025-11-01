# E-Parking System Setup Instructions

## Project Overview

This is a comprehensive parking management system built with:
- **Backend**: Express.js with MongoDB
- **Frontend**: React.js with TypeScript and Material-UI
- **Authentication**: JWT-based authentication
- **Features**: User management, parking lot management, booking system, admin dashboard

## Prerequisites

Make sure you have the following installed on your system:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **MongoDB** - [Download here](https://www.mongodb.com/try/download/community) or use MongoDB Atlas cloud service
3. **Git** - [Download here](https://git-scm.com/)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd parking-system
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file from template
cp .env.example .env
```

### 3. Configure Backend Environment

Edit the `.env` file in the backend directory with your configurations:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/parking_system

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_complex
JWT_EXPIRE=7d

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000
```

**Important**: Change the `JWT_SECRET` to a strong, unique secret key.

### 4. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install --legacy-peer-deps
```

### 5. Configure Frontend Environment

The frontend `.env` file is already configured to connect to the backend at `http://localhost:5000/api`.

## Running the Application

### Option 1: Run Both Services Separately

#### Start the Backend Server

```bash
# In the backend directory
cd backend
npm run dev
```

The backend will start on `http://localhost:5000`

#### Start the Frontend Development Server

```bash
# In the frontend directory (new terminal)
cd frontend
npm start
```

The frontend will start on `http://localhost:3000` and automatically open in your browser.

### Option 2: Database Setup

Make sure MongoDB is running on your system:

#### Local MongoDB
```bash
# Start MongoDB service (varies by OS)
# Windows: MongoDB should start automatically if installed as service
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

#### MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in backend `.env` file

## Project Structure

```
parking-system/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/         # MongoDB/Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   └── utils/          # Utility functions
│   ├── server.js           # Main server file
│   ├── package.json
│   └── .env               # Environment variables
├── frontend/               # React.js client application
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API service functions
│   │   ├── types/         # TypeScript type definitions
│   │   └── utils/         # Utility functions
│   ├── package.json
│   └── .env              # Environment variables
└── README.md
```

## Key Features Implemented

### Backend Features
- **User Authentication**: Registration, login, JWT-based authentication
- **User Management**: Profile management, vehicle information
- **Parking Lot Management**: CRUD operations for parking lots and spots
- **Booking System**: Create, manage, and track parking bookings
- **Admin Dashboard**: Statistics and management tools
- **Security**: Helmet, CORS, rate limiting, input validation

### Frontend Features
- **Responsive Design**: Material-UI with mobile-first approach
- **Authentication Flow**: Login/register with protected routes
- **User Dashboard**: Personal booking management
- **Admin Interface**: Parking lot and user management
- **Search & Booking**: Find and reserve parking spots
- **Real-time Updates**: React Query for data synchronization

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Parking Management
- `GET /api/parking/lots` - Get all parking lots
- `GET /api/parking/lots/:id` - Get single parking lot
- `POST /api/parking/book` - Create booking
- `GET /api/parking/bookings` - Get user bookings

### Admin Routes
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/parking-lots` - Manage parking lots
- `POST /api/admin/parking-lots` - Create parking lot
- `PUT /api/admin/parking-lots/:id` - Update parking lot

## Default User Roles

The system supports three user roles:
- **User**: Can search for parking, make bookings, manage profile
- **Owner**: Can manage their parking lots and view bookings
- **Admin**: Full system access, user management, system analytics

## Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check if MongoDB is running
   - Verify `.env` file configuration
   - Check if port 5000 is available

2. **Frontend won't start**
   - Run `npm install --legacy-peer-deps` to resolve dependency conflicts
   - Check if port 3000 is available

3. **Database connection errors**
   - Verify MongoDB is running
   - Check `MONGODB_URI` in `.env` file
   - Ensure database permissions are correct

4. **CORS errors**
   - Verify `CLIENT_URL` in backend `.env` matches frontend URL
   - Check if both servers are running

### Getting Help

If you encounter issues:
1. Check the browser console for frontend errors
2. Check the terminal/console for backend errors
3. Verify all environment variables are set correctly
4. Ensure MongoDB is running and accessible

## Next Steps

The current implementation includes:
- ✅ Complete backend API with authentication
- ✅ Database models and relationships
- ✅ Frontend routing and basic UI structure
- ✅ Authentication context and services

To further develop the application, you can:
1. Implement detailed booking forms
2. Add payment integration (Stripe/PayPal)
3. Build admin dashboard components
4. Add real-time notifications
5. Implement search and filtering
6. Add map integration for parking lot locations
7. Build mobile applications using React Native

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
