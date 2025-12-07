import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import mapboxService from '../../services/mapboxService';

const PropertyMap = ({ latitude, longitude, address, city }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapError, setMapError] = useState(null);
  const [coords, setCoords] = useState(() => ({
    lat: typeof latitude === 'number' ? latitude : null,
    lng: typeof longitude === 'number' ? longitude : null
  }));
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);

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

    const marker = new mapboxgl.Marker({ color: '#7c3aed' })
      .setLngLat([coords.lng, coords.lat])
      .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupHtml))
      .addTo(mapInstance);

    mapRef.current = mapInstance;

    return () => {
      marker.remove();
      mapInstance.remove();
      mapRef.current = null;
    };
  }, [coords.lat, coords.lng, address, city]);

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
    <div className="w-full h-64 rounded-lg overflow-hidden border border-gray-200">
      {statusMessage ? (
        <div className="w-full h-full flex items-center justify-center text-sm text-gray-500 px-4 text-center">
          {statusMessage}
        </div>
      ) : (
        <div ref={mapContainerRef} className="w-full h-full" />
      )}
    </div>
  );
};

export default PropertyMap;
