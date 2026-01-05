import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';
import { getUserID } from '../utils/storage';
import profileService from './profileService';
import propertyService from './propertyService';
import leaseService from './leaseService';

/**
 * Payment Service - handles all payment-related API calls
 * Based on the business flow:
 * - Tenants pay invoices via POST /api/payment/from-invoice
 * - Payment history can be retrieved for tenants and landlords
 */
const paymentService = {
  /**
   * Format payments with property and sender (tenant) details
   * Similar to leaseService.formatLease
   * @param {Array} payments - List of payment objects
   * @returns {Promise<Array>} Formatted payments with property and tenant details
   */
  formatPayment: async (payments) => {
    if (!Array.isArray(payments)) return [];

    const formatted = [];
    const profileCache = new Map();

    for (const payment of payments) {
      let senderData = null;

      // Get sender (tenant) info
      const senderId = payment.senderId || payment.senderID || payment.tenantId || payment.tenantID;
      if (senderId) {
        if (profileCache.has(senderId)) {
          senderData = profileCache.get(senderId);
        } else {
          try {
            const profile = await profileService.getPublicProfile(senderId);
            profileCache.set(senderId, profile);
            senderData = profile;
          } catch (error) {
            console.error('[PAYMENT SERVICE WARN] Unable to fetch sender profile', senderId, error?.message || error);
          }
        }
      }

      formatted.push({
        ...payment,
        sender: senderData,
        tenantName: senderData?.fullName || senderData?.email || null,
      });
    }

    return formatted;
  },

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
   * Get all payments for properties owned by the logged-in landlord (with formatting)
   * @param {boolean} format - Whether to format payments with property/tenant details
   * @returns {Promise<Array>} List of payments for landlord's properties
   */
  getPaymentsByLandlord: async (format = false) => {
    try {
      const landlordId = getUserID();
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_PAYMENT}/${landlordId}`);
      const payments = response.data || response || [];
      
      if (format) {
        const response = await paymentService.formatPayment(payments);
        console.log(response);
        return response;
      }
      return payments;
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to fetch landlord payments:', error);
      throw error;
    }
  },

  /**
   * Get all payments for properties managed by the logged-in property manager (with formatting)
   * @param {boolean} format - Whether to format payments with property/tenant details
   * @returns {Promise<Array>} List of payments for managed properties
   */
  getPaymentsByManager: async (format = false) => {
    try {
      const managerId = getUserID();
      // TODO: Replace with manager-specific endpoint when available
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_PAYMENT}/${managerId}`);
      const payments = response.data || response || [];
      
      if (format) {
        return await paymentService.formatPayment(payments);
      }
      return payments;
    } catch (error) {
      console.error('[PAYMENT SERVICE] Failed to fetch manager payments:', error);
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
