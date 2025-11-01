import React from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Paper
} from '@mui/material';
import { LocalParking, Search, Payment, Security } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    {
      icon: <Search fontSize="large" />,
      title: 'Find Parking',
      description: 'Locate available parking spots near your destination'
    },
    {
      icon: <LocalParking fontSize="large" />,
      title: 'Reserve Spots',
      description: 'Book your parking space in advance with guaranteed availability'
    },
    {
      icon: <Payment fontSize="large" />,
      title: 'Easy Payment',
      description: 'Secure and convenient payment processing'
    },
    {
      icon: <Security fontSize="large" />,
      title: 'Safe & Secure',
      description: 'Your data and transactions are protected with industry-standard security'
    }
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Paper
        sx={{
          backgroundColor: 'primary.main',
          color: 'white',
          py: 8,
          textAlign: 'center'
        }}
      >
        <Container>
          <Typography variant="h2" component="h1" gutterBottom>
            Smart Parking Made Easy
          </Typography>
          <Typography variant="h5" component="p" gutterBottom sx={{ mb: 4 }}>
            Find, reserve, and pay for parking spots with just a few clicks
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              onClick={() => navigate('/search')}
            >
              Find Parking Now
            </Button>
            {!user && (
              <Button
                variant="outlined"
                color="inherit"
                size="large"
                onClick={() => navigate('/register')}
              >
                Sign Up Free
              </Button>
            )}
          </Box>
        </Container>
      </Paper>

      {/* Features Section */}
      <Container sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom>
          Why Choose E-Parking?
        </Typography>
        <Typography
          variant="h6"
          component="p"
          textAlign="center"
          color="textSecondary"
          sx={{ mb: 6 }}
        >
          Experience the future of parking with our comprehensive platform
        </Typography>
        
        <Box 
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            justifyContent: 'center'
          }}
        >
          {features.map((feature, index) => (
            <Box 
              key={index} 
              sx={{
                width: { xs: '100%', sm: 'calc(50% - 16px)', md: 'calc(25% - 24px)' },
                minWidth: '250px'
              }}
            >
              <Card
                sx={{
                  height: '100%',
                  textAlign: 'center',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ py: 4 }}>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      </Container>

      {/* CTA Section */}
      {!user && (
        <Paper sx={{ backgroundColor: 'grey.100', py: 6 }}>
          <Container>
            <Box textAlign="center">
              <Typography variant="h4" component="h2" gutterBottom>
                Ready to Get Started?
              </Typography>
              <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Join thousands of users who trust E-Parking for their daily parking needs
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/register')}
              >
                Create Your Account
              </Button>
            </Box>
          </Container>
        </Paper>
      )}
    </Box>
  );
};

export default HomePage;
