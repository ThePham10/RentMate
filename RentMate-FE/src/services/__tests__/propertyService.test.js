import propertyService from '../propertyService';
import httpClient from '../httpClient';

// Mock httpClient
jest.mock('../httpClient');

describe('propertyService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getPropertyById', () => {
        it('should fetch property by ID successfully', async () => {
            // Arrange
            const mockProperty = {
                id: '123',
                title: 'Test Property',
                price: 1000000
            };

            httpClient.get.mockResolvedValue({ data: mockProperty });

            // Act
            const result = await propertyService.getPropertyById('123');

            // Assert
            expect(httpClient.get).toHaveBeenCalledWith('/api/property/properties/123');
            expect(result.data).toEqual(mockProperty);
        });

        it('should handle errors when fetching property', async () => {
            httpClient.get.mockRejectedValue(new Error('Network error'));

            await expect(propertyService.getPropertyById('123'))
                .rejects.toThrow('Network error');
        });
    });

    describe('createProperty', () => {
        it('should create property successfully', async () => {
            // Arrange
            const propertyData = {
                title: 'New Property',
                price: 3000000,
                type: 'HOUSE'
            };
            const mockResponse = { id: '456', ...propertyData };
            httpClient.post.mockResolvedValue({ data: mockResponse });

            // Act
            const result = await propertyService.createProperty(propertyData);

            // Assert
            expect(httpClient.post).toHaveBeenCalledWith('/api/property', propertyData);
            expect(result.data).toEqual(mockResponse);
        });
    });

    describe('assignPropertyManager', () => {
        it('should assign manager to property successfully', async () => {
            // Arrange
            const propertyId = 'prop-123';
            const managerId = 'manager-456';
            const mockResponse = { success: true };
            httpClient.put.mockResolvedValue({ data: mockResponse });

            // Act
            const result = await propertyService.assignPropertyManager(propertyId, managerId);

            // Assert
            expect(httpClient.put).toHaveBeenCalledWith(
                `/api/property/${propertyId}/manager/${managerId}`
            );
            expect(result.data).toEqual(mockResponse);
        });

        it('should handle errors when assigning manager', async () => {
            httpClient.put.mockRejectedValue(new Error('Forbidden'));

            await expect(propertyService.assignPropertyManager('123', '456'))
                .rejects.toThrow('Forbidden');
        });
    });

    describe('deleteProperty', () => {
        it('should delete property successfully', async () => {
            // Arrange
            const propertyId = '123';
            httpClient.delete.mockResolvedValue({ data: { success: true } });

            // Act
            await propertyService.deleteProperty(propertyId);

            // Assert
            expect(httpClient.delete).toHaveBeenCalledWith(`/api/property/${propertyId}`);
        });
    });

    describe('updateProperty', () => {
        it('should update property successfully', async () => {
            // Arrange
            const propertyId = '123';
            const updates = { title: 'Updated Title', price: 6000000 };
            const mockResponse = { id: propertyId, ...updates };
            httpClient.put.mockResolvedValue({ data: mockResponse });

            // Act
            const result = await propertyService.updateProperty(propertyId, updates);

            // Assert
            expect(httpClient.put).toHaveBeenCalledWith(`/api/property/${propertyId}`, updates);
            expect(result.data).toEqual(mockResponse);
        });
    });
});
