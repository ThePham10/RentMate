import maintenanceService from '../maintenanceService';
import httpClient from '../httpClient';
import { getUserID } from '../../utils/storage';
import { API_ENDPOINTS } from '../../utils/constants';

// Mock dependencies
jest.mock('../httpClient');
jest.mock('../../utils/storage');

describe('maintenanceService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createMaintenanceRequest', () => {
        it('should create maintenance request successfully', async () => {
            const payload = { title: 'Fix sink', description: 'Leaking' };
            const mockResponse = { id: 1, ...payload };
            httpClient.post.mockResolvedValue(mockResponse);

            const result = await maintenanceService.createMaintenanceRequest(payload);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.REQUEST, payload);
            expect(result).toEqual(mockResponse);
        });

        it('should handle creation error', async () => {
            const error = new Error('Creation failed');
            httpClient.post.mockRejectedValue(error);

            await expect(maintenanceService.createMaintenanceRequest({})).rejects.toThrow(error);
        });
    });

    describe('getTenantMaintenanceRequests', () => {
        it('should fetch tenant requests', async () => {
            getUserID.mockReturnValue('tenant1');
            const mockRequests = [{ id: 1, title: 'Fix' }];
            httpClient.get.mockResolvedValue(mockRequests);

            const result = await maintenanceService.getTenantMaintenanceRequests();

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.TENANT_REQUESTS}/tenant1`);
            // formatMaintenance adds property and propertyTitle fields
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(1);
            expect(result[0].title).toBe('Fix');
        });
    });

    describe('getPropertyMaintenanceRequests', () => {
        it('should fetch property requests', async () => {
            const propertyId = 'prop1';
            const mockRequests = [{ id: 1, title: 'Fix' }];
            httpClient.get.mockResolvedValue(mockRequests);

            const result = await maintenanceService.getPropertyMaintenanceRequests(propertyId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.PROPERTY_REQUESTS}/${propertyId}`);
            // formatMaintenance adds property and propertyTitle fields
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(1);
            expect(result[0].title).toBe('Fix');
        });
    });

    describe('getLandlordMaintenanceRequests', () => {
        it('should fetch landlord requests', async () => {
            getUserID.mockReturnValue('landlord1');
            const mockRequests = [{ id: 1, title: 'Fix' }];
            httpClient.get.mockResolvedValue(mockRequests);

            const result = await maintenanceService.getLandlordMaintenanceRequests();

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.LANDLORD_REQUESTS}/landlord1`);
            // formatMaintenance adds property and propertyTitle fields
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(1);
            expect(result[0].title).toBe('Fix');
        });
    });

    describe('completeMaintenanceRequest', () => {
        it('should complete request successfully', async () => {
            const maintenanceId = 1;
            const mockResponse = { success: true };
            httpClient.put.mockResolvedValue(mockResponse);

            const result = await maintenanceService.completeMaintenanceRequest(maintenanceId);

            expect(httpClient.put).toHaveBeenCalledWith(`${API_ENDPOINTS.COMPLETE_REQUEST}/${maintenanceId}`);
            expect(result).toEqual(mockResponse);
        });
    });

    describe('uploadMaintenanceImages', () => {
        it('should upload images successfully', async () => {
            const maintenanceId = 1;
            const files = [
                new File(['content'], 'image1.png', { type: 'image/png' }),
                new File(['content'], 'image2.png', { type: 'image/png' })
            ];
            const mockResponse = { success: true };
            httpClient.post.mockResolvedValue(mockResponse);

            const result = await maintenanceService.uploadMaintenanceImages(maintenanceId, files);

            expect(httpClient.post).toHaveBeenCalledWith(
                `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images`,
                expect.any(FormData)
            );
            expect(result).toEqual(mockResponse);
        });
    });

    describe('updateMaintenanceImage', () => {
        it('should update image successfully', async () => {
            const maintenanceId = 1;
            const imageId = 2;
            const formData = new FormData();
            const mockResponse = { success: true };
            httpClient.put.mockResolvedValue(mockResponse);

            const result = await maintenanceService.updateMaintenanceImage(maintenanceId, imageId, formData);

            expect(httpClient.put).toHaveBeenCalledWith(
                `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images/${imageId}`,
                formData
            );
            expect(result).toEqual(mockResponse);
        });
    });

    describe('deleteMaintenanceImage', () => {
        it('should delete image successfully', async () => {
            const maintenanceId = 1;
            const imageId = 2;
            const mockResponse = { success: true };
            httpClient.delete.mockResolvedValue(mockResponse);

            const result = await maintenanceService.deleteMaintenanceImage(maintenanceId, imageId);

            expect(httpClient.delete).toHaveBeenCalledWith(
                `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images/${imageId}`
            );
            expect(result).toEqual(mockResponse);
        });
    });
});
