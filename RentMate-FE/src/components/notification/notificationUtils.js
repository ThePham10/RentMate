/**
 * Notification Utility Functions
 * 
 * This module provides helper functions to create and format notifications
 * based on different business events in the RentMate application.
 * 
 * NOTE: Backend now handles all notification creation.
 * The notification sending functions below are commented out.
 * Only NOTIFICATION_EVENTS and formatting utilities are kept for reference.
 * 
 * Notification Events:
 * - PAYMENT_PAID: Payment received
 * - PAYMENT_DUE_DATE: Payment reminder (3 days before)
 * - PAYMENT_OVERDUE: Overdue payment alert
 * - LEASE_ACTIVE: Lease activated
 * - LEASE_INACTIVE: Lease expired/renewal reminder
 * - LEASE_CREATE: New lease created
 * - MAINTENANCE_PENDING: New maintenance request
 * - MAINTENANCE_DONE: Maintenance completed
 */

// Backend handles notification creation - import commented out
// import notificationService from '../../services/notificationService';

/**
 * Notification event types matching backend enum
 */
export const NOTIFICATION_EVENTS = {
  PAYMENT_PAID: 'PAYMENT_PAID',
  PAYMENT_DUE_DATE: 'PAYMENT_DUE_DATE',
  PAYMENT_OVERDUE: 'PAYMENT_OVERDUE',
  LEASE_CREATE: 'LEASE_CREATE',
  LEASE_ACTIVE: 'LEASE_ACTIVE',
  LEASE_INACTIVE: 'LEASE_INACTIVE',
  MAINTENANCE_PENDING: 'MAINTENANCE_PENDING',
  MAINTENANCE_DONE: 'MAINTENANCE_DONE',
};

/**
 * Format currency amount to Vietnamese Dong
 * @param {number} amount - The amount to format
 * @returns {string} Formatted amount with VND suffix
 */
const formatCurrency = (amount) => {
  if (amount == null) return '0 VND';
  return `${Number(amount).toLocaleString('vi-VN')} VND`;
};

/**
 * Format date to readable string
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/**
 * Build notification data for different event types
 */
const notificationBuilders = {
  /**
   * Payment Paid Notification
   * Sent to landlord when tenant makes a payment
   */
  [NOTIFICATION_EVENTS.PAYMENT_PAID]: (data) => ({
    event: NOTIFICATION_EVENTS.PAYMENT_PAID,
    description: `Payment received: ${formatCurrency(data.amount)} for invoice #${data.invoiceId || 'N/A'}`,
  }),

  /**
   * Payment Due Date Reminder
   * Sent to tenant 3 days before payment due date
   */
  [NOTIFICATION_EVENTS.PAYMENT_DUE_DATE]: (data) => ({
    event: NOTIFICATION_EVENTS.PAYMENT_DUE_DATE,
    description: `Reminder: Payment of ${formatCurrency(data.amount)} is due on ${formatDate(data.dueDate)}`,
  }),

  /**
   * Payment Overdue Notification
   * Sent to tenant and landlord when payment is overdue
   */
  [NOTIFICATION_EVENTS.PAYMENT_OVERDUE]: (data) => ({
    event: NOTIFICATION_EVENTS.PAYMENT_OVERDUE,
    description: data.isLandlord
      ? `Overdue Payment Alert: Tenant has overdue payment of ${formatCurrency(data.amount)} (${data.daysOverdue || 0} day(s) overdue)`
      : `Overdue Payment: ${formatCurrency(data.amount)} is ${data.daysOverdue || 0} day(s) overdue`,
  }),

  /**
   * Lease Created Notification
   * Sent to tenant when landlord creates a new lease
   */
  [NOTIFICATION_EVENTS.LEASE_CREATE]: (data) => ({
    event: NOTIFICATION_EVENTS.LEASE_CREATE,
    description: `New lease created for property: ${data.propertyTitle || data.propertyId || 'N/A'}. Duration: ${formatDate(data.startDate)} to ${formatDate(data.endDate)}`,
  }),

  /**
   * Lease Activated Notification
   * Sent to both parties when lease becomes active
   */
  [NOTIFICATION_EVENTS.LEASE_ACTIVE]: (data) => ({
    event: NOTIFICATION_EVENTS.LEASE_ACTIVE,
    description: `Lease activated for property: ${data.propertyTitle || data.propertyId || 'N/A'}. Lease period: ${formatDate(data.startDate)} to ${formatDate(data.endDate)}`,
  }),

  /**
   * Lease Inactive/Expiring Notification
   * Sent as renewal reminder before lease expires
   */
  [NOTIFICATION_EVENTS.LEASE_INACTIVE]: (data) => ({
    event: NOTIFICATION_EVENTS.LEASE_INACTIVE,
    description: data.isLandlord
      ? `Lease Renewal Reminder: Lease for property ${data.propertyTitle || data.propertyId || 'N/A'} expires in ${data.daysUntilExpiry || 0} day(s)`
      : `Lease Renewal Reminder: Your lease expires in ${data.daysUntilExpiry || 0} day(s). Please contact your landlord regarding renewal.`,
  }),

  /**
   * Maintenance Pending Notification
   * Sent to landlord/manager when tenant creates a maintenance request
   */
  [NOTIFICATION_EVENTS.MAINTENANCE_PENDING]: (data) => ({
    event: NOTIFICATION_EVENTS.MAINTENANCE_PENDING,
    description: `New maintenance request created for property ID: ${data.propertyId || 'N/A'}${data.description ? ` - ${data.description.substring(0, 50)}${data.description.length > 50 ? '...' : ''}` : ''}`,
  }),

  /**
   * Maintenance Done Notification
   * Sent to tenant when maintenance request is completed
   */
  [NOTIFICATION_EVENTS.MAINTENANCE_DONE]: (data) => ({
    event: NOTIFICATION_EVENTS.MAINTENANCE_DONE,
    description: `Your maintenance request${data.requestId ? ` #${data.requestId}` : ''} has been marked as COMPLETED${data.propertyTitle ? ` for property: ${data.propertyTitle}` : ''}`,
  }),
};

/**
 * Build notification data for a specific event type
 * @param {string} eventType - One of NOTIFICATION_EVENTS values
 * @param {Object} data - Event-specific data
 * @returns {Object} Notification data with event and description
 */
export const buildNotificationData = (eventType, data = {}) => {
  const builder = notificationBuilders[eventType];
  if (!builder) {
    console.warn(`[NOTIFICATION UTILS] Unknown event type: ${eventType}`);
    return {
      event: eventType,
      description: data.description || 'Notification',
    };
  }
  return builder(data);
};

// =============================================================================
// Backend handles all notification creation - functions below are commented out
// =============================================================================

// /**
//  * Create and send a notification to a specific user
//  * @param {string} receiverId - The UUID of the user to receive the notification
//  * @param {string} eventType - One of NOTIFICATION_EVENTS values
//  * @param {Object} eventData - Event-specific data for building the notification message
//  * @returns {Promise<Object>} Created notification or null if failed
//  */
// export const sendNotification = async (receiverId, eventType, eventData = {}) => {
//   if (!receiverId) {
//     console.warn('[NOTIFICATION UTILS] Cannot send notification: receiverId is required');
//     return null;
//   }
//
//   try {
//     const notificationData = buildNotificationData(eventType, eventData);
//     const result = await notificationService.createNotification(receiverId, notificationData);
//     console.log(`[NOTIFICATION UTILS] Notification sent: ${eventType} to ${receiverId}`);
//     return result;
//   } catch (error) {
//     console.error(`[NOTIFICATION UTILS] Failed to send notification: ${eventType}`, error);
//     // Don't throw - notifications should not block main operations
//     return null;
//   }
// };

// /**
//  * Send notification to multiple receivers
//  * @param {string[]} receiverIds - Array of user UUIDs
//  * @param {string} eventType - One of NOTIFICATION_EVENTS values
//  * @param {Object} eventData - Event-specific data
//  * @returns {Promise<Object[]>} Array of created notifications
//  */
// export const sendNotificationToMany = async (receiverIds, eventType, eventData = {}) => {
//   if (!Array.isArray(receiverIds) || receiverIds.length === 0) {
//     console.warn('[NOTIFICATION UTILS] Cannot send notifications: receiverIds must be a non-empty array');
//     return [];
//   }
//
//   const results = await Promise.all(
//     receiverIds.map((receiverId) => sendNotification(receiverId, eventType, eventData))
//   );
//
//   return results.filter(Boolean); // Filter out nulls from failed sends
// };

// =============================================================================
// Convenience functions for specific notification types - commented out
// =============================================================================

// /**
//  * Send payment received notification to landlord
//  * @param {string} landlordId - Landlord's user ID
//  * @param {Object} paymentData - { amount, invoiceId }
//  */
// export const notifyPaymentReceived = async (landlordId, paymentData) => {
//   return sendNotification(landlordId, NOTIFICATION_EVENTS.PAYMENT_PAID, paymentData);
// };

// /**
//  * Send payment due reminder to tenant
//  * @param {string} tenantId - Tenant's user ID
//  * @param {Object} invoiceData - { amount, dueDate }
//  */
// export const notifyPaymentDue = async (tenantId, invoiceData) => {
//   return sendNotification(tenantId, NOTIFICATION_EVENTS.PAYMENT_DUE_DATE, invoiceData);
// };

// /**
//  * Send overdue payment notification
//  * @param {string} receiverId - User ID (tenant or landlord)
//  * @param {Object} overdueData - { amount, daysOverdue, isLandlord }
//  */
// export const notifyPaymentOverdue = async (receiverId, overdueData) => {
//   return sendNotification(receiverId, NOTIFICATION_EVENTS.PAYMENT_OVERDUE, overdueData);
// };

// /**
//  * Send lease creation notification to tenant
//  * @param {string} tenantId - Tenant's user ID
//  * @param {Object} leaseData - { propertyId, propertyTitle, startDate, endDate }
//  */
// export const notifyLeaseCreated = async (tenantId, leaseData) => {
//   return sendNotification(tenantId, NOTIFICATION_EVENTS.LEASE_CREATE, leaseData);
// };

// /**
//  * Send lease activation notification
//  * @param {string} receiverId - User ID (tenant or landlord)
//  * @param {Object} leaseData - { propertyId, propertyTitle, startDate, endDate }
//  */
// export const notifyLeaseActivated = async (receiverId, leaseData) => {
//   return sendNotification(receiverId, NOTIFICATION_EVENTS.LEASE_ACTIVE, leaseData);
// };

// /**
//  * Send lease expiring/renewal reminder
//  * @param {string} receiverId - User ID (tenant or landlord)
//  * @param {Object} leaseData - { propertyId, propertyTitle, daysUntilExpiry, isLandlord }
//  */
// export const notifyLeaseExpiring = async (receiverId, leaseData) => {
//   return sendNotification(receiverId, NOTIFICATION_EVENTS.LEASE_INACTIVE, leaseData);
// };

// /**
//  * Send new maintenance request notification to landlord/manager
//  * @param {string} receiverId - Landlord or Property Manager's user ID
//  * @param {Object} maintenanceData - { propertyId, description }
//  */
// export const notifyMaintenanceCreated = async (receiverId, maintenanceData) => {
//   return sendNotification(receiverId, NOTIFICATION_EVENTS.MAINTENANCE_PENDING, maintenanceData);
// };

// /**
//  * Send maintenance completed notification to tenant
//  * @param {string} tenantId - Tenant's user ID
//  * @param {Object} maintenanceData - { requestId, propertyTitle }
//  */
// export const notifyMaintenanceCompleted = async (tenantId, maintenanceData) => {
//   return sendNotification(tenantId, NOTIFICATION_EVENTS.MAINTENANCE_DONE, maintenanceData);
// };

export default {
  NOTIFICATION_EVENTS,
  buildNotificationData,
  // sendNotification,
  // sendNotificationToMany,
  // notifyPaymentReceived,
  // notifyPaymentDue,
  // notifyPaymentOverdue,
  // notifyLeaseCreated,
  // notifyLeaseActivated,
  // notifyLeaseExpiring,
  // notifyMaintenanceCreated,
  // notifyMaintenanceCompleted,
};
