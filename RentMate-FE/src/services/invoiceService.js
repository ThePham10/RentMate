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
   * Returns only the earliest unpaid invoice from each lease
   * @returns {Promise<Array>} List of earliest unpaid invoices per lease
   */
  getUnpaidInvoices: async () => {
    try {
      console.log("Get unpaid invoices");
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_INVOICES}/unpaid`);
      const allInvoices = response.data || response || [];
      
      // Group invoices by leaseId
      const invoicesByLease = {};
      allInvoices.forEach(invoice => {
        const leaseId = invoice.leaseId;
        if (!invoicesByLease[leaseId]) {
          invoicesByLease[leaseId] = [];
        }
        invoicesByLease[leaseId].push(invoice);
      });
      
      // Get the earliest invoice from each lease
      const earliestInvoices = Object.values(invoicesByLease).map(invoices => {
        // Sort by due date (earliest first)
        return invoices.sort((a, b) => {
          const dateA = new Date(a.dueDate);
          const dateB = new Date(b.dueDate);
          return dateA - dateB;
        })[0]; // Return the first (earliest) invoice
      });
      
      console.log("Earliest unpaid invoices:", earliestInvoices);
      return earliestInvoices;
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
   * Get payment report for property manager (includes total received, pending, overdue)
   * @returns {Promise<Object>} Payment report summary for managed properties
   * TODO: Replace with manager-specific endpoint when available
   */
  getManagerReport: async () => {
    try {
      // TODO: Replace with API_ENDPOINTS.MANAGER_INVOICE_REPORT when available
      const response = await httpClient.get(API_ENDPOINTS.LANDLORD_INVOICE_REPORT);
      return response.data || response;
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch manager report: ', error);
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
      const response = await httpClient.get(`${API_ENDPOINTS.LEASE_INVOICES}/${leaseId}`);
      console.log(response);
      return response.data || response || [];
    } catch (error) {
      console.error('[INVOICE SERVICE] Failed to fetch invoices by lease: ', error);
      throw error;
    }
  },
};

export default invoiceService;
