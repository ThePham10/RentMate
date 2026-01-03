import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { getUserID } from '../utils/storage';

/**
 * Payment Service - handles all payment-related API calls
 * Based on the business flow:
 * - Tenants pay invoices via POST /api/payment/from-invoice
 * - Payment history can be retrieved for tenants and landlords
 */
const paymentService = {
  /**
   * Get all payments for the currently logged-in tenant
   * @returns {Promise<Array>} List of tenant's payments
   */
  getPaymentsByTenant: async () => {
    try {
      const tenantId = getUserID();
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_PAYMENT}/${tenantId}`);
      return response.data || response || [];
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to fetch tenant payments:', error);
      throw error;
    }
  },

  /**
   * Get all payments for properties owned by the logged-in landlord
   * @returns {Promise<Array>} List of payments for landlord's properties
   */
  getPaymentsByLandlord: async () => {
    try {
      const landlordId = getUserID();
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_PAYMENT}/${landlordId}`);
      return response.data || response || [];
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to fetch landlord payments:', error);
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
      console.error('[PAYMENT SERVICE] Failed to fetch payment:', error);
      throw error;
    }
  },

  /**
   * Get payment by invoice ID
   * @param {string} invoiceId - The invoice ID
   * @returns {Promise<Object>} Payment details for the invoice
   */
  getPaymentByInvoice: async (invoiceId) => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.INVOICE_PAYMENT}/${invoiceId}`);
      return response.data || response;
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to fetch payment by invoice:', error);
      throw error;
    }
  },

  /**
   * Create a payment from an invoice (tenant makes a payment)
   * This is the main payment method per business flow
   * @param {Object} paymentData - Payment details { invoiceId, paymentMethod }
   * @returns {Promise<Object>} Created payment transaction
   */
  createPaymentFromInvoice: async (paymentData) => {
    try {
      const response = await httpClient.post(API_ENDPOINTS.PAYMENT_FROM_INVOICE, paymentData);
      return response.data || response;
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to create payment from invoice:', error);
      throw error;
    }
  },
};

export default paymentService;
