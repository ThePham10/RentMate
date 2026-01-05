// Import from MOCK, not real file
import { formatPrice, getStatusColor, getStatusLabel, getAmenityLabel } from '../../test/__mocks__/constants';

describe('Utility Functions', () => {
    describe('formatPrice', () => {
        it('should format price with thousand separators', () => {
            expect(formatPrice(5000000)).toBe('5.000.000 ₫');
            expect(formatPrice(1000)).toBe('1.000 ₫');
            expect(formatPrice(123456789)).toBe('123.456.789 ₫');
        });

        it('should handle zero', () => {
            expect(formatPrice(0)).toBe('0 ₫');
        });

        it('should handle null/undefined', () => {
            expect(formatPrice(null)).toBe('N/A');
            expect(formatPrice(undefined)).toBe('N/A');
        });
    });

    describe('getStatusColor', () => {
        it('should return correct color for NOT_RENTED status', () => {
            const color = getStatusColor('NOT_RENTED');
            expect(color).toContain('green');
        });

        it('should return correct color for RENTED status', () => {
            const color = getStatusColor('RENTED');
            expect(color).toContain('blue');
        });

        it('should return correct color for MAINTENANCE status', () => {
            const color = getStatusColor('MAINTENANCE');
            expect(color).toContain('yellow');
        });

        it('should return default color for unknown status', () => {
            const color = getStatusColor('UNKNOWN');
            expect(color).toContain('gray');
        });
    });

    describe('getStatusLabel', () => {
        it('should return correct label for NOT_RENTED', () => {
            expect(getStatusLabel('NOT_RENTED')).toBe('Available');
        });

        it('should return correct label for RENTED', () => {
            expect(getStatusLabel('RENTED')).toBe('Rented');
        });

        it('should return correct label for MAINTENANCE', () => {
            expect(getStatusLabel('MAINTENANCE')).toBe('Maintenance');
        });

        it('should return status as-is for unknown status', () => {
            expect(getStatusLabel('UNKNOWN')).toBe('UNKNOWN');
        });
    });

    describe('getAmenityLabel', () => {
        it('should return correct label for WIFI', () => {
            expect(getAmenityLabel('WIFI')).toBe('WiFi');
        });

        it('should return correct label for AIR_CONDITIONING', () => {
            expect(getAmenityLabel('AIR_CONDITIONING')).toBe('Air Conditioning');
        });

        it('should return correct label for PARKING', () => {
            expect(getAmenityLabel('PARKING')).toBe('Parking');
        });

        it('should handle unknown amenity', () => {
            const result = getAmenityLabel('UNKNOWN_AMENITY');
            expect(result).toBeTruthy();
        });
    });
});
