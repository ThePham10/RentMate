import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { getUser } from '../utils/storage';
import profileService from './profileService';

/**
 * Payment Service - handles all payment-related API calls
 */
const paymentService = {
  /**
   * Get all payments for the currently logged-in tenant
   * @returns {Promise<Array>} List of tenant's payments
   */
    getPaymentsByTenant: async () => {
        try {
            const user = getUser();
            if (!user?.email) {
                throw new Error('User not logged in');
            }
            const tenant = await profileService.searchUserByEmail(user.email);
            const response = await httpClient.get(`${API_ENDPOINTS.TENANT_PAYMENT}/${tenant.userId}`);
            return response.data || response || [];
        } catch (error) {
            console.error('Failed to fetch tenant payments:', error);
            throw error;
        }
    },

  /**
   * Get all payments for properties owned by the logged-in landlord
   * @returns {Promise<Array>} List of payments for landlord's properties
   */
    getPaymentsByLandlord: async () => {
        try {
            const user = getUser();
            if (!user?.email) {
                throw new Error('User not logged in');
            }
            const landlord = await profileService.searchUserByEmail(user.email);
            const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_PAYMENT}/${landlord.userId}`);
            return response.data || response || [];
        } catch (error) {
            console.error('Failed to fetch landlord payments:', error);
            throw error;
        }
    },

  /**
   * Get a specific payment by ID
   * @param {string|number} paymentId - The payment ID
   * @returns {Promise<Object>} Payment details
   */
    getPaymentById: async (paymentId) => {
        try {
            const response = await httpClient.get(`${API_ENDPOINTS.PAYMENT}/${paymentId}`);
            return response.data || response;
        } catch (error) {
            console.error('Failed to fetch payment:', error);
            throw error;
        }
    },

  /**
   * Create a new payment (tenant makes a payment)
   * @param {Object} paymentData - Payment details
   * @param {string} paymentData.leaseId - The lease ID
   * @param {number} paymentData.amount - Payment amount
   * @param {string} paymentData.paymentMethod - Payment method (card, bank, etc.)
   * @param {string} paymentData.description - Payment description
   * @returns {Promise<Object>} Created payment
   */
    createPayment: async (paymentData) => {
        try {
            const response = await httpClient.post(API_ENDPOINTS.PAYMENT, paymentData);
            return response.data || response;
        } catch (error) {
            console.error('Failed to create payment:', error);
            throw error;
        }
    },

  // TODO: Add more payment methods as needed
  // updatePaymentStatus: async (paymentId, status) => { ... },
  // getPaymentsByProperty: async (propertyId) => { ... },
  // getPaymentsByLease: async (leaseId) => { ... },
};

export default paymentService;
