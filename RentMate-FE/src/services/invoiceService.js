import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Invoice Service - handles all invoice-related API calls
 * Based on the business flow:
 * - Tenants view unpaid invoices and pay them
 * - Invoices are automatically created when a lease becomes ACTIVE
 * - Each invoice represents monthly rent for the lease period
 */
const invoiceService = {
  /**
   * Get all unpaid invoices for the currently logged-in tenant
   * @returns {Promise<Array>} List of unpaid invoices
   */
  getUnpaidInvoices: async () => {
    try {
      console.log("Get unpaid invoices");
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_INVOICES}/unpaid`);
      console.log(response);
      return response.data || response || [];
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch unpaid invoices: ', error);
      throw error;
    }
  },

    /**
   * Get all invoices for the currently logged-in tenant
   * @returns {Promise<Array>} List of tenant invoices
   */
  getTenantInvoices: async () => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_INVOICES}/all`);
      return response.data || response || [];
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch tenant invoices: ', error);
      throw error;
    }
  },




  /**
   * Get all invoices for the landlord's properties
   * @returns {Promise<Array>} List of all invoices for landlord
   */
  getLandlordInvoices: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.LANDLORD_INVOICES);
      return response.data || response || [];
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch landlord invoices: ', error);
      throw error;
    }
  },

  /**
   * Get payment report for landlord (includes total received, pending, overdue)
   * @returns {Promise<Object>} Payment report summary
   */
  getLandlordReport: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.LANDLORD_INVOICE_REPORT);
      return response.data || response;
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch landlord report: ', error);
      throw error;
    }
  },

  /**
   * Get a specific invoice by ID
   * @param {string|number} invoiceId - The invoice ID
   * @returns {Promise<Object>} Invoice details
   */
  getInvoiceById: async (invoiceId) => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.INVOICE}/${invoiceId}`);
      return response.data || response;
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch invoice: ', error);
      throw error;
    }
  },

  /**
   * Get all invoices for a specific lease
   * @param {string} leaseId - The lease ID
   * @returns {Promise<Array>} List of invoices for the lease
   */
  getInvoicesByLease: async (leaseId) => {
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.LEASE_INVOICES}${leaseId}`);
      return response.data || response || [];
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch invoices by lease: ', error);
      throw error;
    }
  },
};

export default invoiceService;
