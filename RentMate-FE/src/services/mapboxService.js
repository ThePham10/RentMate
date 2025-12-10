const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const MAPBOX_BASE_URL = 'https://api.mapbox.com/geocoding/v5/mapbox.places';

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
  }
};

export default mapboxService;
