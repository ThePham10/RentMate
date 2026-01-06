import httpClient from './httpClient';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Document Service - handles all document-related API calls
 * Based on the business flow:
 * - Lease agreements are auto-generated when a lease is created
 * - Payment receipts/invoices are auto-generated when payment is made
 * - Documents can be retrieved by entity type and ID
 */
const documentService = {
  /**
   * Upload a new document
   * @param {File} file - The file to upload
   * @param {string} relatedEntity - Entity type: LEASE, TRANSACTION, PROPERTY, INVOICE
   * @param {string} relatedEntityId - UUID of the related entity
   * @param {string} folder - Optional storage folder name
   * @returns {Promise<Object>} Uploaded document metadata
   */
  uploadDocument: async (file, relatedEntity, relatedEntityId, folder = '') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('relatedEntity', relatedEntity);
      formData.append('relatedEntityId', relatedEntityId);
      if (folder) {
        formData.append('folder', folder);
      }
      
      const response = await httpClient.post(API_ENDPOINTS.DOCUMENT, formData);
      return response.data || response;
    } catch (error) {
      console.error('[DOCUMENT SERVICE] Failed to upload document:', error);
      throw error;
    }
  },

  /**
   * Get all documents for a specific entity
   * @param {string} relatedEntity - Entity type: LEASE, TRANSACTION, PROPERTY, INVOICE
   * @param {string} relatedEntityId - UUID of the related entity
   * @returns {Promise<Array>} List of documents for the entity
   */
  getDocumentsByEntity: async (relatedEntity, relatedEntityId) => {
    try {
      const response = await httpClient.get(
        `${API_ENDPOINTS.DOCUMENT_BY_ENTITY}/${relatedEntity}/${relatedEntityId}`
      );
      return response.data || response || [];
    } catch (error) {
      console.error('[DOCUMENT SERVICE] Failed to fetch documents:', error);
      throw error;
    }
  },

  /**
   * Get lease agreement document for a specific lease
   * @param {string} leaseId - The lease ID
   * @returns {Promise<Array>} Lease documents
   */
  getLeaseDocuments: async (leaseId) => {
    return documentService.getDocumentsByEntity('LEASE', leaseId);
  },

  /**
   * Get payment receipt/invoice document for a specific transaction
   * @param {string} transactionId - The transaction ID
   * @returns {Promise<Array>} Transaction documents
   */
  getTransactionDocuments: async (transactionId) => {
    return documentService.getDocumentsByEntity('TRANSACTION', transactionId);
  },

  /**
   * Get property-related documents
   * @param {string} propertyId - The property ID
   * @returns {Promise<Array>} Property documents
   */
  getPropertyDocuments: async (propertyId) => {
    return documentService.getDocumentsByEntity('PROPERTY', propertyId);
  },

  /**
   * Get invoice PDF document
   * @param {string} invoiceId - The invoice ID
   * @returns {Promise<Array>} Invoice documents
   */
  getInvoiceDocuments: async (invoiceId) => {
    return documentService.getDocumentsByEntity('INVOICE', invoiceId);
  },

  /**
   * Delete a document by ID
   * @param {string} documentId - The document ID to delete
   * @returns {Promise<void>}
   */
  deleteDocument: async (documentId) => {
    try {
      await httpClient.delete(`${API_ENDPOINTS.DOCUMENT}/${documentId}`);
    } catch (error) {
      console.error('[DOCUMENT SERVICE] Failed to delete document:', error);
      throw error;
    }
  },
};

export default documentService;
