import leaseService from '../leaseService';
import httpClient from '../httpClient';
import profileService from '../profileService';
import propertyService from '../propertyService';
import { getUserID } from '../../utils/storage';
import { API_ENDPOINTS, formatDate } from '../../utils/constants';

// Mock dependencies
jest.mock('../httpClient');
jest.mock('../profileService');
jest.mock('../propertyService');
jest.mock('../../utils/storage');

// Mock formatDate to return a consistent format for testing
jest.mock('../../utils/constants', () => ({
    ...jest.requireActual('../../utils/constants'),
    formatDate: jest.fn((date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC',
        });
    })
}));

describe('leaseService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('formatLease', () => {
        it('should return empty array if leases is not an array', async () => {
            const result = await leaseService.formatLease(null);
            expect(result).toEqual([]);
        });

        it('should format leases correctly with dates', async () => {
            const leases = [
                {
                    id: 1,
                    startDate: '2023-01-01T00:00:00.000Z',
                    endDate: '2024-01-01T00:00:00.000Z'
                }
            ];

            const result = await leaseService.formatLease(leases);

            expect(result).toHaveLength(1);
            expect(result[0].startDate).toMatch(/\d{2}\/\d{2}\/\d{4}/);
            expect(result[0].endDate).toMatch(/\d{2}\/\d{2}\/\d{4}/);
        });

        it('should fetch tenant profile when source is property', async () => {
            const leases = [{ id: 1, tenantID: 'tenant1', startDate: '2023-01-01' }];
            const mockTenantProfile = { id: 'tenant1', name: 'Tenant Name' };
            profileService.getPublicProfile.mockResolvedValue(mockTenantProfile);

            const result = await leaseService.formatLease(leases, { source: 'property' });

            expect(profileService.getPublicProfile).toHaveBeenCalledWith('tenant1');
            expect(result[0].tenantProfile).toEqual(mockTenantProfile);
        });

        it('should fetch property details when source is tenant', async () => {
            const leases = [{ id: 1, propertyID: 'prop1', startDate: '2023-01-01' }];
            const mockProperty = { id: 'prop1', name: 'Property Name' };
            propertyService.getPropertyById.mockResolvedValue(mockProperty);

            const result = await leaseService.formatLease(leases, { source: 'tenant' });

            expect(propertyService.getPropertyById).toHaveBeenCalledWith('prop1');
            expect(result[0].property).toEqual(mockProperty);
        });
    });

    describe('activateLease', () => {
        it('should activate lease successfully', async () => {
            const leaseId = 1;
            const mockResponse = { success: true };
            httpClient.patch.mockResolvedValue(mockResponse);

            const result = await leaseService.activateLease(leaseId);

            expect(httpClient.patch).toHaveBeenCalledWith(`${API_ENDPOINTS.LEASE}/${leaseId}/activate`);
            expect(result).toEqual(mockResponse);
        });

        it('should handle activation error', async () => {
            const leaseId = 1;
            const error = new Error('Activation failed');
            httpClient.patch.mockRejectedValue(error);

            await expect(leaseService.activateLease(leaseId)).rejects.toThrow(error);
        });
    });

    describe('createLease', () => {
        it('should create lease successfully with tenantResult', async () => {
            const payload = {
                property: { id: 'prop1', landlordID: 'landlord1' },
                tenantResult: { userId: 'tenant1' },
                title: 'Lease Title',
                startDate: '2023-01-01',
                endDate: '2024-01-01'
            };

            const mockResponse = { success: true };
            httpClient.post.mockResolvedValue(mockResponse);

            const result = await leaseService.createLease(payload);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.CREATE_LEASE, {
                landlordId: 'landlord1',
                propertyId: 'prop1',
                tenantId: 'tenant1',
                description: 'Lease Title',
                startDate: '2023-01-01',
                endDate: '2024-01-01'
            });
            expect(result).toEqual(mockResponse);
        });

        it('should handle undefined tenantId when tenantResult is missing', async () => {
            const payload = {
                property: { id: 'prop1', landlordID: 'landlord1' },
                title: 'Lease Title',
                startDate: '2023-01-01',
                endDate: '2024-01-01'
            };

            const mockResponse = { success: true };
            httpClient.post.mockResolvedValue(mockResponse);

            const result = await leaseService.createLease(payload);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.CREATE_LEASE, {
                landlordId: 'landlord1',
                propertyId: 'prop1',
                tenantId: undefined,
                description: 'Lease Title',
                startDate: '2023-01-01',
                endDate: '2024-01-01'
            });
            expect(result).toEqual(mockResponse);
        });
    });

    describe('getLandlordLeases', () => {
        it('should fetch landlord leases', async () => {
            const propertyId = 'prop1';
            const mockLeases = [{ id: 1 }];
            httpClient.get.mockResolvedValue(mockLeases);

            const result = await leaseService.getLandlordLeases(propertyId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.LANDLORD_LEASE}/${propertyId}`);
            expect(result).toEqual(mockLeases);
        });
    });

    describe('getTenantLeases', () => {
        it('should fetch and format tenant leases', async () => {
            getUserID.mockReturnValue('tenant1');
            const mockResponse = [{ id: 1, propertyID: 'prop1' }];
            httpClient.get.mockResolvedValue(mockResponse);

            // Spy on formatLease since it calls itself recursively/internally or we test the composition
            // However, since we're testing the service, we can rely on the real formatLease logic 
            // but we need to mock internal calls if we want to isolate.
            // Here we trust formatLease integration within the same file.

            // Mock propertyService as it will be called by formatLease with source='tenant'
            const mockProperty = { id: 'prop1', name: 'My Property' };
            propertyService.getPropertyById.mockResolvedValue(mockProperty);

            const result = await leaseService.getTenantLeases();

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.TENANT_LEASE}/tenant1`);
            expect(result[0].property).toEqual(mockProperty);
        });
    });

    describe('getPropertyLeases', () => {
        it('should fetch and format property leases', async () => {
            const propertyId = 'prop1';
            const mockProperty = { id: 'prop1', landlordID: 'landlord1' };
            const mockLeases = [
                { id: 1, propertyID: 'prop1' },
                { id: 2, propertyID: 'prop2' } // Should be filtered out
            ];

            propertyService.getPropertyById.mockResolvedValue(mockProperty);
            httpClient.get.mockResolvedValue(mockLeases);

            const result = await leaseService.getPropertyLeases(propertyId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.LANDLORD_LEASE}/landlord1`);
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(1);
        });
    });
});
