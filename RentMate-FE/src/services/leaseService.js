import { API_ENDPOINTS } from "../utils/constants";
import httpClient from "./httpClient";
import profileService from "./profileService";

// Lease API helpers
const leaseService = {
  // Create a lease 
  createLease: async (payload) => {
    try {
      const tenantProfile = await profileService.searchUserByEmail(payload.tenantEmail);
      const tenantId = tenantProfile?.userId || tenantProfile?.id;


      console.log(tenantId + " " + JSON.stringify(payload));
      const response = await httpClient.post(API_ENDPOINTS.CREATE_LEASE, {
        landlordId: payload.property?.landlordID,
        propertyId: payload.property?.id,
        tenantId,
        description: payload.title,
        startDate: payload.startDate,
        endDate: payload.endDate,
      });

      
      console.log("[Create lease]: " + response);
    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Create lease: ", error?.message || error);
      throw error;
    }
  },

  getLandlordLeases: async (propertyId) => {
    
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_LEASE}/${propertyId}`);
      return response
    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get landlord lease: " + error?.message || error);
    }

  },


  getTenantLeases: async (tenantId) => {
    
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_LEASE}/${tenantId}`);
      return response
    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get landlord lease: " + error?.message || error);
    }

  }


};

export default leaseService;