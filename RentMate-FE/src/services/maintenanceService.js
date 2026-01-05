import httpClient from "./httpClient";
import { API_ENDPOINTS } from "../utils/constants";
import { getUserID } from "../utils/storage";
import propertyService from "./propertyService";


const maintenanceService = {
  /**
   * Format maintenance requests with property details
   * Similar to leaseService.formatLease
   * @param {Array} maintenanceList - List of maintenance requests
   * @returns {Promise<Array>} Formatted maintenance requests with property details
   */
  formatMaintenance: async (maintenanceList) => {
    if (!Array.isArray(maintenanceList)) return [];

    const formatted = [];
    const propertyCache = new Map();

    for (const maintenance of maintenanceList) {
      let propertyData = null;
      const propertyId = maintenance.propertyID ?? maintenance.propertyId;

      if (propertyId) {
        if (propertyCache.has(propertyId)) {
          propertyData = propertyCache.get(propertyId);
        } else {
          try {
            const prop = await propertyService.getPropertyById(propertyId);
            propertyCache.set(propertyId, prop);
            propertyData = prop;
          } catch (error) {
            console.error("[MAINTENANCE SERVICE WARN] Unable to fetch property", propertyId, error?.message || error);
          }
        }
      }

      formatted.push({
        ...maintenance,
        property: propertyData,
        propertyTitle: propertyData?.title || `Property ${propertyId?.substring?.(0, 8) || 'Unknown'}`,
      });
    }

    return formatted;
  },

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
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_REQUESTS}/${tenantId}`);
      return await maintenanceService.formatMaintenance(response);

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
      const response = await httpClient.get(`${API_ENDPOINTS.PROPERTY_REQUESTS}/${propertyId}`);
      return await maintenanceService.formatMaintenance(response);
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
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_REQUESTS}/${landlordId}`);
      return await maintenanceService.formatMaintenance(response);


    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Create landlord maintenance error: ", error);
      throw error;
    }

  },

  /**
   * Get all maintenance requests for properties managed by a property manager
   * @returns {Promise<Array>} List of maintenance requests for managed properties
   */
  getManagerMaintenanceRequests: async () => {
    try {
      // Fetch all properties managed by this property manager
      const properties = await propertyService.getMyManagerProperties();
      
      if (!Array.isArray(properties) || properties.length === 0) {
        return [];
      }

      // Fetch maintenance requests for each property in parallel
      const requestsArrays = await Promise.all(
        properties.map((prop) => 
          maintenanceService.getPropertyMaintenanceRequests(prop.id)
        )
      );

      // Flatten the arrays of requests into a single array
      const allRequests = requestsArrays.flat().filter(Boolean);
      
      console.log("[MAINTENANCE SERVICE] Manager requests:", allRequests);
      return allRequests;
    } catch(error) {
      console.error("[MAINTENANCE SERVICE] Get manager maintenance error: ", error);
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
