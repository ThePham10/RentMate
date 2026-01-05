import paymentService from '../paymentService';
import httpClient from '../httpClient';
import { getUserID } from '../../utils/storage';
import { API_ENDPOINTS } from '../../utils/constants';

// Mock dependencies
jest.mock('../httpClient');
jest.mock('../../utils/storage');

describe('paymentService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getPaymentsByTenant', () => {
        it('should fetch tenant payments', async () => {
            getUserID.mockReturnValue('tenant1');
            const mockPayments = [{ id: 1, amount: 100 }];
            httpClient.get.mockResolvedValue({ data: mockPayments });

            const result = await paymentService.getPaymentsByTenant();

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.TENANT_PAYMENT}/tenant1`);
            expect(result).toEqual(mockPayments);
        });

        it('should handle null response data', async () => {
            getUserID.mockReturnValue('tenant1');
            httpClient.get.mockResolvedValue({ data: null });

            const result = await paymentService.getPaymentsByTenant();
            // Service returns response.data (null) or response ({data: null}) or []
            // Since response.data is null, it falls to response || []
            expect(result).toEqual({ data: null });
        });
    });

    describe('getPaymentsByLandlord', () => {
        it('should fetch landlord payments', async () => {
            getUserID.mockReturnValue('landlord1');
            const mockPayments = [{ id: 1, amount: 100 }];
            httpClient.get.mockResolvedValue({ data: mockPayments });

            const result = await paymentService.getPaymentsByLandlord();

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.LANDLORD_PAYMENT}/landlord1`);
            expect(result).toEqual(mockPayments);
        });
    });

    describe('getPaymentById', () => {
        it('should fetch payment by ID', async () => {
            const paymentId = 1;
            const mockPayment = { id: 1, amount: 100 };
            httpClient.get.mockResolvedValue({ data: mockPayment });

            const result = await paymentService.getPaymentById(paymentId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.PAYMENT}/${paymentId}`);
            expect(result).toEqual(mockPayment);
        });
    });

    describe('getPaymentByInvoice', () => {
        it('should fetch payment by invoice ID', async () => {
            const invoiceId = 'inv1';
            const mockPayment = { id: 1, invoiceId: 'inv1' };
            httpClient.get.mockResolvedValue({ data: mockPayment });

            const result = await paymentService.getPaymentByInvoice(invoiceId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.INVOICE_PAYMENT}/${invoiceId}`);
            expect(result).toEqual(mockPayment);
        });
    });

    describe('createPaymentFromInvoice', () => {
        it('should create payment successfully', async () => {
            const paymentData = { invoiceId: 'inv1', amount: 100 };
            const mockResponse = { success: true };
            httpClient.post.mockResolvedValue({ data: mockResponse });

            const result = await paymentService.createPaymentFromInvoice(paymentData);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.PAYMENT_FROM_INVOICE, paymentData);
            expect(result).toEqual(mockResponse);
        });

        it('should handle payment creation error', async () => {
            const error = new Error('Payment failed');
            httpClient.post.mockRejectedValue(error);

            await expect(paymentService.createPaymentFromInvoice({})).rejects.toThrow(error);
        });
    });
});
