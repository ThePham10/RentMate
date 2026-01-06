import { API_BASE_URL } from '../utils/constants';
import { getToken, removeToken } from '../utils/storage';

class HttpClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = getToken();
    
    const isFormData = options.body instanceof FormData;
    
    const headers = {
      // Don't set Content-Type for FormData - browser will set it with boundary
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    };
    
    const config = {
      ...options,
      headers
    };

    console.log('Request:', options.method || 'GET', url);
    console.log('Is FormData:', isFormData);
    if (token) console.log('Token:', token.substring(0, 20) + '...');

    try {
      const response = await fetch(url, config);
      
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error response:', errorData);

        // Only redirect on 401 if NOT on auth endpoints (login/register) 
        const isAuthEndpoint = endpoint.includes('/login') || endpoint.includes('/register');
        if (response.status === 401 && !isAuthEndpoint) {
          removeToken();
          window.location.href = '/login';
        }
        
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const data = await response.json();
        console.log('Response data:', data);
        return data;
      } else {
        console.log('Response data: (Non-JSON)');
        return response.ok; 
      }
    } catch (error) {
      console.error('HTTP request failed:', error);
      throw error;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { method: 'GET', ...options });
  }

  post(endpoint, data, options = {}) {

    const body = data instanceof FormData ? data : JSON.stringify(data);
    
    return this.request(endpoint, {
      method: 'POST',
      body,
      ...options
    });
  }

  put(endpoint, data, options = {}) {

    const body = data instanceof FormData ? data : JSON.stringify(data);
    
    return this.request(endpoint, {
      method: 'PUT',
      body,
      ...options
    });
  }

    patch(endpoint, data, options = {}) {

    const body = data instanceof FormData ? data : JSON.stringify(data);
    
    return this.request(endpoint, {
      method: 'PATCH',
      body,
      ...options
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { method: 'DELETE', ...options });
  }
}

const httpClient = new HttpClient();
export default httpClient;

export { httpClient };