import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Box, CircularProgress, Alert, Button, Chip } from '@mui/material';
import { LocationOn, Directions } from '@mui/icons-material';
import { ParkingLot } from '../../types/parking';

interface MapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  parkingLots?: ParkingLot[];
  selectedLot?: ParkingLot;
  height?: string | number;
  showDirections?: boolean;
  onLotSelect?: (lot: ParkingLot) => void;
}

interface GoogleMapProps {
  center: { lat: number; lng: number };
  zoom: number;
  parkingLots?: ParkingLot[];
  selectedLot?: ParkingLot;
  showDirections?: boolean;
  onLotSelect?: (lot: ParkingLot) => void;
}

// Google Maps component
const GoogleMap: React.FC<GoogleMapProps> = ({ 
  center, 
  zoom, 
  parkingLots, 
  selectedLot,
  showDirections,
  onLotSelect 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [infoWindow, setInfoWindow] = useState<google.maps.InfoWindow | null>(null);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !map) {
      const mapInstance = new google.maps.Map(mapRef.current, {
        center,
        zoom,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
      
      setMap(mapInstance);
      setInfoWindow(new google.maps.InfoWindow());
      setDirectionsService(new google.maps.DirectionsService());
      setDirectionsRenderer(new google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#1976d2',
          strokeWeight: 4
        }
      }));
    }
  }, [mapRef, map, center, zoom]);

  // Set directions renderer on map
  useEffect(() => {
    if (map && directionsRenderer) {
      directionsRenderer.setMap(map);
    }
  }, [map, directionsRenderer]);

  // Clear existing markers
  const clearMarkers = () => {
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);
  };

  // Create parking lot markers
  useEffect(() => {
    if (map && parkingLots && infoWindow) {
      clearMarkers();
      
      const newMarkers = parkingLots.map(lot => {
        const marker = new google.maps.Marker({
          position: {
            lat: lot.address.coordinates.latitude,
            lng: lot.address.coordinates.longitude
          },
          map,
          title: lot.name,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 24 16 24s16-12 16-24c0-8.8-7.2-16-16-16z" fill="${selectedLot?.id === lot.id ? '#dc004e' : '#1976d2'}"/>
                <circle cx="16" cy="16" r="6" fill="white"/>
                <text x="16" y="20" text-anchor="middle" fill="${selectedLot?.id === lot.id ? '#dc004e' : '#1976d2'}" font-size="12" font-family="Arial">P</text>
              </svg>
            `),
            scaledSize: new google.maps.Size(32, 40),
            anchor: new google.maps.Point(16, 40)
          }
        });

        marker.addListener('click', () => {
          const availabilityColor = lot.capacity.available > 20 ? 'green' : 
                                   lot.capacity.available > 5 ? 'orange' : 'red';
          
          const content = `
            <div style="max-width: 300px; padding: 10px;">
              <h3 style="margin: 0 0 10px 0; color: #1976d2;">${lot.name}</h3>
              <p style="margin: 5px 0; color: #666;">
                <strong>📍 Address:</strong><br>
                ${lot.address.street}<br>
                ${lot.address.city}, ${lot.address.state} ${lot.address.zipCode}
              </p>
              <p style="margin: 5px 0; color: #666;">
                <strong>💰 Price:</strong> $${lot.pricing.hourly.toFixed(2)}/hour
              </p>
              <p style="margin: 5px 0;">
                <strong>🚗 Availability:</strong> 
                <span style="color: ${availabilityColor}; font-weight: bold;">
                  ${lot.capacity.available}/${lot.capacity.total} spots
                </span>
              </p>
              <div style="margin: 10px 0;">
                ${lot.features.map(feature => 
                  `<span style="
                    background: #e3f2fd; 
                    color: #1976d2; 
                    padding: 2px 6px; 
                    border-radius: 4px; 
                    font-size: 12px; 
                    margin: 2px;
                    display: inline-block;
                  ">${feature.replace('-', ' ')}</span>`
                ).join('')}
              </div>
              <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button 
                  onclick="window.openDirections('${lot.address.coordinates.latitude}', '${lot.address.coordinates.longitude}', '${lot.name.replace(/'/g, "\\'")}')" 
                  style="
                    background: #1976d2; 
                    color: white; 
                    border: none; 
                    padding: 8px 16px; 
                    border-radius: 4px; 
                    cursor: pointer;
                    font-size: 14px;
                  "
                >
                  🧭 Get Directions
                </button>
                <button 
                  onclick="window.selectParkingLot('${lot.id}')" 
                  style="
                    background: #dc004e; 
                    color: white; 
                    border: none; 
                    padding: 8px 16px; 
                    border-radius: 4px; 
                    cursor: pointer;
                    font-size: 14px;
                  "
                >
                  📋 View Details
                </button>
              </div>
            </div>
          `;
          
          infoWindow.setContent(content);
          infoWindow.open(map, marker);
          
          // Set up global functions for the buttons
          (window as any).openDirections = (lat: string, lng: string, name: string) => {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${encodeURIComponent(name)}`;
            window.open(url, '_blank');
          };
          
          (window as any).selectParkingLot = (lotId: string) => {
            const selectedLot = parkingLots.find(l => l.id === lotId);
            if (selectedLot && onLotSelect) {
              onLotSelect(selectedLot);
            }
          };
        });

        return marker;
      });
      
      setMarkers(newMarkers);
    }
  }, [map, parkingLots, infoWindow, selectedLot, onLotSelect]);

  // Show directions to selected lot
  useEffect(() => {
    if (map && selectedLot && showDirections && directionsService && directionsRenderer) {
      // Get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const origin = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            
            const destination = {
              lat: selectedLot.address.coordinates.latitude,
              lng: selectedLot.address.coordinates.longitude
            };
            
            directionsService.route(
              {
                origin,
                destination,
                travelMode: google.maps.TravelMode.DRIVING
              },
              (result, status) => {
                if (status === google.maps.DirectionsStatus.OK) {
                  directionsRenderer.setDirections(result);
                }
              }
            );
          },
          () => {
            // Fallback to showing just the parking lot location
            map.setCenter({
              lat: selectedLot.address.coordinates.latitude,
              lng: selectedLot.address.coordinates.longitude
            });
            map.setZoom(15);
          }
        );
      }
    }
  }, [selectedLot, showDirections, map, directionsService, directionsRenderer]);

  return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />;
};

// Loading component
const MapLoading: React.FC = () => (
  <Box 
    sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100%',
      backgroundColor: '#f5f5f5'
    }}
  >
    <Box sx={{ textAlign: 'center' }}>
      <CircularProgress size={40} />
      <Box sx={{ mt: 2 }}>Loading map...</Box>
    </Box>
  </Box>
);

// Error component
const MapError: React.FC<{ error: Error }> = ({ error }) => (
  <Box sx={{ p: 2 }}>
    <Alert severity="error">
      Failed to load map: {error.message}
    </Alert>
  </Box>
);

// Render function for different map states
const render = (status: Status): React.ReactElement => {
  switch (status) {
    case Status.LOADING:
      return <MapLoading />;
    case Status.FAILURE:
      return <MapError error={new Error('Failed to load Google Maps')} />;
    case Status.SUCCESS:
      return <MapLoading />; // This will be replaced by the actual map
  }
};

// Main ParkingMap component
const ParkingMap: React.FC<MapProps> = ({ 
  center = { lat: 40.7589, lng: -73.9851 }, // Default to NYC
  zoom = 12,
  parkingLots,
  selectedLot,
  height = 400,
  showDirections = false,
  onLotSelect
}) => {
  return (
    <Box sx={{ height, width: '100%', position: 'relative' }}>
      <Wrapper 
        apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'demo_key'} 
        render={render}
        libraries={['places']}
      >
        <GoogleMap 
          center={center}
          zoom={zoom}
          parkingLots={parkingLots}
          selectedLot={selectedLot}
          showDirections={showDirections}
          onLotSelect={onLotSelect}
        />
      </Wrapper>
      
      {/* Map controls overlay */}
      {selectedLot && (
        <Box 
          sx={{ 
            position: 'absolute',
            top: 16,
            left: 16,
            backgroundColor: 'white',
            borderRadius: 2,
            p: 2,
            boxShadow: 3,
            maxWidth: 300
          }}
        >
          <Chip 
            icon={<LocationOn />}
            label={selectedLot.name}
            color="primary"
            sx={{ mb: 1 }}
          />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button 
              size="small" 
              variant="outlined"
              startIcon={<Directions />}
              onClick={() => {
                const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedLot.address.coordinates.latitude},${selectedLot.address.coordinates.longitude}&destination_place_id=${encodeURIComponent(selectedLot.name)}`;
                window.open(url, '_blank');
              }}
            >
              Directions
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ParkingMap;
