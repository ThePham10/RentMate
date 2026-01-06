// Mock httpClient for testing
export const API_BASE_URL = 'http://localhost:9090';

const httpClient = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
};

export default httpClient;
