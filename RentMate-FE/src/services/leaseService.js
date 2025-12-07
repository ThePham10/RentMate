import { API_ENDPOINTS } from "../utils/constants";
import httpClient from "./httpClient";
import profileService from "./profileService";
import propertyService from "./propertyService";

// Lease API helpers
const leaseService = {

  formatLease: async (leases) => {
    if (!Array.isArray(leases)) return [];

    const formatDate = (value) => {
      if (!value) return "";
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime())
        ? value
        : parsed.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "UTC",
          });
    };

    const formatted = [];
    for (const lease of leases) {
      const tenantId = lease.tenantID;
      let tenantProfile = null;
      try {
        tenantProfile = tenantId ? await profileService.getPublicProfile(tenantId) : null;
      } catch (err) {
        console.log("[LEASE SERVICE WARN] Unable to fetch tenant profile", tenantId, err?.message || err);
      }
      formatted.push({
        ...lease,
        tenantProfile,
        startDate: formatDate(lease.startDate),
        endDate: formatDate(lease.endDate),
      });
    }

    return formatted;

  },




  // Create a lease 
  createLease: async (payload) => {
    try {
      const tenantProfile = await profileService.searchUserByEmail(payload.tenantEmail);
      const tenantId = tenantProfile?.userId || tenantProfile?.id;
      return await httpClient.post(API_ENDPOINTS.CREATE_LEASE, {
        landlordId: payload.property?.landlordID,
        propertyId: payload.property?.id,
        tenantId,
        description: payload.title,
        startDate: payload.startDate,
        endDate: payload.endDate,
      });

    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Create lease: ", error?.message || error);
      throw error;
    }
  },

  getLandlordLeases: async (propertyId) => {
    
    try {
      return await httpClient.get(`${API_ENDPOINTS.LANDLORD_LEASE}/${propertyId}`);
    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get landlord lease: " + error?.message || error);
    }

  },


  getTenantLeases: async (tenantId) => {
    
    try {
      return await httpClient.get(`${API_ENDPOINTS.TENANT_LEASE}/${tenantId}`);
    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get tenant lease: " + error?.message || error);
    }

  },

  getPropertyLeases: async ( propertyId) => {
    const property = await propertyService.getPropertyById(propertyId);
    const landlordId = property?.landlordID;
    if (!landlordId) {
      console.log('[LEASE SERVICE] Missing landlordId for property', propertyId);
      return [];
    }
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.LANDLORD_LEASE}/${landlordId}`);
      // return response.filter((lease) => lease.propertyID == propertyId); 

      const curPropertyLeases = Array.isArray(response)
        ? response.filter((lease) => String(lease.propertyID ?? lease.propertyId) === String(propertyId))
        : [];

      return await leaseService.formatLease(curPropertyLeases); 


    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get property lease: " + error?.message || error);
    }
  },

};

export default leaseService;