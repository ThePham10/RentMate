

// Placeholder for creating a lease; wire to backend when available
export const createLease = async (payload) => {
  // TODO: integrate with lease API endpoint
  console.log('leaseService.createLease payload', payload);
  return payload;
};

export default {
  createLease,
};
