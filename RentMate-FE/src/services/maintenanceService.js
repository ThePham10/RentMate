import httpClient from "./httpClient";
import { API_ENDPOINTS } from "../utils/constants";
import { getUserID } from "../utils/storage";


const maintenanceService = {
  /**
   * Create a new maintenance request
   * POST /api/maintenance
   * @param {Object} payload - The maintenance request data
   * @returns {Promise<Object>} The created maintenance request
   */
  createMaintenanceRequest: async (payload) => {
    try {
      return await httpClient.post(API_ENDPOINTS.REQUEST, payload);
    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Create maintenance error: ", error);
      throw error;
    }

  },

  /**
   * Get all maintenance requests for a tenant
   * GET /api/maintenance/all-tenant-maintenance-requests/{tenantId}
   * @returns {Promise<Array>} List of maintenance requests
   */
  getTenantMaintenanceRequests: async () => {
    try {
      const tenantId = getUserID();
      return await httpClient.get(`${API_ENDPOINTS.TENANT_REQUESTS}/${tenantId}`);


    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Get tenant maintenance error: ", error);
      throw error;
    }
  },

  /**
   * Get all maintenance requests for a property
   * GET /api/maintenance/all-property-maintenance-requests/{propertyId}
   * @param {string|number} propertyId - The property ID
   * @returns {Promise<Array>} List of maintenance requests
   */
  getPropertyMaintenanceRequests: async (propertyId) => {
    try {
      return await httpClient.get(`${API_ENDPOINTS.PROPERTY_REQUESTS}/${propertyId}`);
    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Get property maintenance error: ", error);
    }

  },

  /**
   * Get all maintenance requests for a landlord
   * GET /api/maintenance/all-landlord-maintenance-requests/{landlordId}
   * @returns {Promise<Array>} List of maintenance requests
   */
  getLandlordMaintenanceRequests: async () => {

    try {
      const landlordId = getUserID();
      return await httpClient.get(`${API_ENDPOINTS.LANDLORD_REQUESTS}/${landlordId}`);


    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Create landlord maintenance error: ", error);
      throw error;
    }

  },

  /**
   * Complete/resolve a maintenance request
   * PUT /api/maintenance/complete-maintenance-request/{maintenanceId}
   * @param {string|number} maintenanceId - The maintenance request ID
   * @returns {Promise<Object>} The updated maintenance request
   */
  completeMaintenanceRequest: async (maintenanceId) => {

    try {

      return await httpClient.put(`${API_ENDPOINTS.COMPLETE_REQUEST}/${maintenanceId}`);

    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Complete maintenance error: ", error);
      throw error;
    }    
  },

  /**
   * Upload images for a maintenance request (max 5 images total)
   * POST /api/maintenance/{maintenanceId}/images
   * @param {string|number} maintenanceId - The maintenance request ID
   * @param {FormData} formData - FormData containing the images
   * @returns {Promise<Object>} The upload response
   */
  uploadMaintenanceImages: async (maintenanceId, files) => {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('files', file);
      console.log(`Added file ${index + 1}/${files.length}: ${file.name} (${file.size} bytes)`);
    });

    try {
      const response =  await httpClient.post(
        `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images`,
        formData
      );
        console.log("Upload images successfully", response);
        return response
    } catch (error) {
      console.error('[MAINTENANCE SERVICE] Error while uploading images: ', error);
      throw error;
    }
  },

  /**
   * Update a specific maintenance image
   * PUT /api/maintenance/{maintenanceId}/images/{imageId}
   * @param {string|number} maintenanceId - The maintenance request ID
   * @param {string|number} imageId - The image ID
   * @param {FormData} formData - FormData containing the new image
   * @returns {Promise<Object>} The updated image data
   */
  updateMaintenanceImage: async (maintenanceId, imageId, formData) => {
    try {
      return await httpClient.put(
        `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images/${imageId}`,
        formData
      );

    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Update maintenance image error: ", error);
      throw error;
    }
  },

  /**
   * Delete a specific maintenance image
   * DELETE /api/maintenance/{maintenanceId}/images/{imageId}
   * @param {string|number} maintenanceId - The maintenance request ID
   * @param {string|number} imageId - The image ID
   * @returns {Promise<void>}
   */
  deleteMaintenanceImage: async (maintenanceId, imageId) => {
    try {
      return await httpClient.delete(
        `${API_ENDPOINTS.REQUEST}/${maintenanceId}/images/${imageId}`
      );
    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Delete maintenance image error: ", error);
      throw error;
    }
  },
};

export default maintenanceService;
