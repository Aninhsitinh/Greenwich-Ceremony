import prisma from '../prisma.js';

/**
 * Logs an administrative or system action to the AuditLog table.
 * 
 * @param {string} userId - The ID of the user performing the action (Staff/Admin)
 * @param {string} action - The action string (e.g., "TICKET_SCANNED", "REGISTRATION_APPROVED")
 * @param {Object} [details] - Additional contextual details
 * @param {string} [targetId] - The ID of the entity being acted upon
 * @param {string} [targetModel] - The Model name of the entity
 * @param {string} [ipAddress] - The IP address of the requester
 */
export const logAuditAction = async ({ userId, action, details = null, targetId = null, targetModel = null, ipAddress = null }) => {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                details: details ? JSON.stringify(details) : null,
                targetId,
                targetModel,
                ipAddress
            }
        });
    } catch (error) {
        // We log the error but don't throw it so that audit logging doesn't break the main business logic
        console.error('[Audit Logger] Failed to write audit log:', error);
    }
};
