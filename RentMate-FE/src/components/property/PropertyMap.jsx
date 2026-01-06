import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import mapboxService from '../../services/mapboxService';

const PropertyMap = ({ latitude, longitude, address, city, showUserLocation = false }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapError, setMapError] = useState(null);
  const [coords, setCoords] = useState(() => ({
    lat: typeof latitude === 'number' ? latitude : null,
    lng: typeof longitude === 'number' ? longitude : null
  }));
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [travelMode, setTravelMode] = useState('driving');
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  // Get user's current location
  useEffect(() => {
    if (!showUserLocation) return;

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(userCoords);
        },
        (error) => {
          console.error('Error getting user location:', error);
        }
      );
    }
  }, [showUserLocation]);

  // Format duration from seconds to readable string
  const formatDuration = (seconds) => {
    if (seconds < 60) return `${Math.round(seconds)} giây`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} phút`;
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return `${hours} giờ ${mins} phút`;
  };

  // Format distance from meters to readable string
  const formatDistance = (meters) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  // Get directions when user location and property coords are available
  useEffect(() => {
    if (!showUserLocation || !userLocation || coords.lat == null || coords.lng == null) return;

    const fetchDirections = async () => {
      setIsLoadingRoute(true);
      try {
        const result = await mapboxService.getDirections(
          { lng: userLocation.lng, lat: userLocation.lat },
          { lng: coords.lng, lat: coords.lat },
          travelMode
        );
        setRouteInfo(result);
      } catch (error) {
        console.error('Error getting directions:', error);
        setRouteInfo(null);
      } finally {
        setIsLoadingRoute(false);
      }
    };

    fetchDirections();
  }, [showUserLocation, userLocation, coords.lat, coords.lng, travelMode]);

  useEffect(() => {
    let cancelled = false;

    const hasProvidedCoords = typeof latitude === 'number' && typeof longitude === 'number';

    if (hasProvidedCoords) {
      setCoords({ lat: latitude, lng: longitude });
      setMapError(null);
      return () => {
        cancelled = true;
      };
    }

    if (!address && !city) {
      setMapError('Missing address information. Cannot resolve coordinates.');
      setCoords({ lat: null, lng: null });
      return () => {
        cancelled = true;
      };
    }

    const resolveCoordinates = async () => {
      setIsResolvingAddress(true);
      setMapError(null);
      try {
        const result = await mapboxService.geocodeAddress(address, city);
        if (!cancelled) {
          setCoords({ lat: result.latitude, lng: result.longitude });
        }
      } catch (error) {
        console.error('Failed to geocode address', error);
        if (!cancelled) {
          setMapError(error.message || 'Unable to resolve address coordinates.');
          setCoords({ lat: null, lng: null });
        }
      } finally {
        if (!cancelled) {
          setIsResolvingAddress(false);
        }
      }
    };

    resolveCoordinates();

    return () => {
      cancelled = true;
    };
  }, [latitude, longitude, address, city]);

  useEffect(() => {
    if (coords.lat == null || coords.lng == null) {
      return;
    }

    const token = mapboxService.getAccessToken();
    if (!token) {
      setMapError('Missing VITE_MAPBOX_TOKEN in your frontend environment.');
      return;
    }

    setMapError(null);
    mapboxgl.accessToken = token;

    const mapInstance = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [coords.lng, coords.lat],
      zoom: 14
    });

    mapInstance.addControl(new mapboxgl.NavigationControl(), 'top-right');

    const popupHtml = `
      <div style="font-size:12px;">
        <strong>${address || 'Property location'}</strong><br/>
        ${city || ''}
      </div>
    `;

    const propertyMarker = new mapboxgl.Marker({ color: '#7c3aed' })
      .setLngLat([coords.lng, coords.lat])
      .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupHtml))
      .addTo(mapInstance);

    // Add user location marker if available
    let userMarker = null;
    if (showUserLocation && userLocation) {
      const userPopupHtml = `
        <div style="font-size:12px;">
          <strong>Vị trí của bạn</strong>
        </div>
      `;

      userMarker = new mapboxgl.Marker({ color: '#ef4444' }) // Red color for user
        .setLngLat([userLocation.lng, userLocation.lat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(userPopupHtml))
        .addTo(mapInstance);

      // Adjust map to show both markers
      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend([coords.lng, coords.lat]);
      bounds.extend([userLocation.lng, userLocation.lat]);
      
      mapInstance.fitBounds(bounds, {
        padding: 80,
        maxZoom: 14
      });

      // Draw route if available
      mapInstance.on('load', () => {
        if (routeInfo?.geometry) {
          // Add route line
          mapInstance.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: routeInfo.geometry
            }
          });

          mapInstance.addLayer({
            id: 'route-background',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#4338ca',
              'line-width': 8,
              'line-opacity': 0.4
            }
          });

          mapInstance.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#4f46e5',
              'line-width': 4
            }
          });
        }
      });
    }

    mapRef.current = mapInstance;

    return () => {
      propertyMarker.remove();
      if (userMarker) userMarker.remove();
      mapInstance.remove();
      mapRef.current = null;
    };
  }, [coords.lat, coords.lng, address, city, userLocation, routeInfo]);

  // Travel mode icons
  const travelModes = [
    { id: 'driving', label: 'Lái xe', icon: '🚗' },
    { id: 'walking', label: 'Đi bộ', icon: '🚶' },
    { id: 'cycling', label: 'Xe đạp', icon: '🚴' }
  ];

  const renderStatus = () => {
    if (mapError) {
      return mapError;
    }
    if (isResolvingAddress) {
      return 'Resolving address with Mapbox...';
    }
    if (coords.lat == null || coords.lng == null) {
      return 'Coordinates unavailable for this property.';
    }
    return null;
  };

  const statusMessage = renderStatus();

  return (
    <div className="w-full">
      <div className="w-full h-64 rounded-lg overflow-hidden border border-gray-200">
        {statusMessage ? (
          <div className="w-full h-full flex items-center justify-center text-sm text-gray-500 px-4 text-center">
            {statusMessage}
          </div>
        ) : (
          <div ref={mapContainerRef} className="w-full h-full" />
        )}
      </div>
      
      {/* Route info panel */}
      {showUserLocation && userLocation && !statusMessage && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          {/* Travel mode selector */}
          <div className="flex gap-2 mb-3">
            {travelModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTravelMode(mode.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  travelMode === mode.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                }`}
              >
                <span>{mode.icon}</span>
                <span>{mode.label}</span>
              </button>
            ))}
          </div>

          {/* Route information */}
          {isLoadingRoute ? (
            <div className="text-sm text-gray-500">Đang tìm đường...</div>
          ) : routeInfo ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🕐</span>
                <div>
                  <div className="text-lg font-semibold text-indigo-600">
                    {formatDuration(routeInfo.duration)}
                  </div>
                  <div className="text-xs text-gray-500">Thời gian</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📍</span>
                <div>
                  <div className="text-lg font-semibold text-gray-700">
                    {formatDistance(routeInfo.distance)}
                  </div>
                  <div className="text-xs text-gray-500">Khoảng cách</div>
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${coords.lat},${coords.lng}&travelmode=${travelMode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                <span>🗺️</span>
                <span>Mở Google Maps</span>
              </a>
            </div>
          ) : (
            <div className="text-sm text-gray-500">Không thể tìm đường đi</div>
          )}

          {/* Legend */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-violet-600"></span>
              <span>Bất động sản</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span>Vị trí của bạn</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyMap;
