import { API_ENDPOINTS } from "../utils/constants";
import httpClient from "./httpClient";
import profileService from "./profileService";
import propertyService from "./propertyService";
import { getUserID } from "../utils/storage";

// Lease API helpers
const leaseService = {

  formatLease: async (leases, { source } = {}) => {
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
    // simple cache to avoid refetching the same property when formatting tenant leases
    const propertyCache = new Map();

    for (const lease of leases) {
      let extra = {};

      if (source === "property") {
        const tenantId = lease.tenantID ?? lease.tenantId ?? lease.tenant?.id;
        try {
          extra.tenantProfile = tenantId ? await profileService.getPublicProfile(tenantId) : null;
        } catch (err) {
          console.log("[LEASE SERVICE WARN] Unable to fetch tenant profile", tenantId, err?.message || err);
        }
      }

      if (source === "tenant") {
        const propertyId = lease.propertyID ?? lease.propertyId;
        if (propertyId) {
          if (propertyCache.has(propertyId)) {
            extra.property = propertyCache.get(propertyId);
          } else {
            try {
              const prop = await propertyService.getPropertyById(propertyId);
              propertyCache.set(propertyId, prop);
              extra.property = prop;
            } catch (err) {
              console.log("[LEASE SERVICE WARN] Unable to fetch property", propertyId, err?.message || err);
            }
          }
        }
      }

      formatted.push({
        ...lease,
        ...extra,
        startDate: formatDate(lease.startDate),
        endDate: formatDate(lease.endDate),
      });
    }

    return formatted;

  },

  activateLease: async (leaseId) => {
    try {
      return await httpClient.patch(`${API_ENDPOINTS.LEASE}/${leaseId}/activate`);
    } catch (error) {
      console.error("[LEASE SERVICE] Failed to activate lease: ", error);
      throw error;
    }
  },


  // Create a lease 
  createLease: async (payload) => {
    try {
      const tenantId = getUserID();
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


  getTenantLeases: async () => {
    const tenantId = getUserID();
    try {
      const response = await httpClient.get(`${API_ENDPOINTS.TENANT_LEASE}/${tenantId}`);
      return await leaseService.formatLease(response, { source: "tenant" });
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

      const curPropertyLeases = Array.isArray(response)
        ? response.filter((lease) => String(lease.propertyID ?? lease.propertyId) === String(propertyId))
        : [];

      return await leaseService.formatLease(curPropertyLeases, { source: "property" }); 


    } catch (error) {
      console.log("[LEASE SERVICE ERROR] Get property lease: " + error?.message || error);
    }
  },

};

export default leaseService;