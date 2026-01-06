const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const MAPBOX_BASE_URL = 'https://api.mapbox.com/geocoding/v5/mapbox.places';
const MAPBOX_DIRECTIONS_URL = 'https://api.mapbox.com/directions/v5/mapbox';

const mapboxService = {
  getAccessToken() {
    return MAPBOX_TOKEN;
  },

  async geocodeAddress(address, city) {
    const token = this.getAccessToken();
    if (!token) {
      throw new Error('Missing VITE_MAPBOX_TOKEN in the frontend environment.');
    }

    const query = [address, city].filter(Boolean).join(', ').trim();
    if (!query) {
      throw new Error('Address information is required for geocoding.');
    }

    const url = `${MAPBOX_BASE_URL}/${encodeURIComponent(query)}.json?country=vn&limit=1&types=address&access_token=${token}`;

    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.message || 'Failed to reach Mapbox Geocoding API.');
    }

    const feature = data?.features?.[0];
    const [longitude, latitude] = feature?.center || [];

    if (latitude == null || longitude == null) {
      throw new Error('Mapbox could not determine coordinates for this address.');
    }

    return {
      latitude,
      longitude,
      placeName: feature?.place_name || query
    };
  },

  /**
   * Get driving directions between two points
   * @param {Object} origin - { lng, lat }
   * @param {Object} destination - { lng, lat }
   * @param {string} profile - 'driving', 'walking', 'cycling', 'driving-traffic'
   * @returns {Object} - { route, distance, duration, steps }
   */
  async getDirections(origin, destination, profile = 'driving') {
    const token = this.getAccessToken();
    if (!token) {
      throw new Error('Missing VITE_MAPBOX_TOKEN in the frontend environment.');
    }

    const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    const url = `${MAPBOX_DIRECTIONS_URL}/${profile}/${coordinates}?geometries=geojson&steps=true&overview=full&language=vi&access_token=${token}`;

    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.message || 'Failed to get directions from Mapbox.');
    }

    const route = data?.routes?.[0];
    if (!route) {
      throw new Error('No route found between these locations.');
    }

    return {
      geometry: route.geometry,
      distance: route.distance, // in meters
      duration: route.duration, // in seconds
      steps: route.legs?.[0]?.steps || []
    };
  }
};

export default mapboxService;
