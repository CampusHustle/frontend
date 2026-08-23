import apiClient from './client.js'
import { API_ENDPOINTS } from '../config/env.js'

/**
 * Searches and browses notes across the platform
 * @param {{ q?: string, course?: string, minPrice?: number, maxPrice?: number, sortBy?: string, page?: number, limit?: number }} [params]
 * @returns {Promise<{ success: boolean, count: number, notes?: Array, data?: Array, total?: number }>}
 */
export async function searchNotes(params = {}) {
  return apiClient.get(API_ENDPOINTS.NOTES.SEARCH, { params })
}

/**
 * Retrieves a single note document by ID
 * @param {string} noteId
 * @returns {Promise<{ success: boolean, note?: Object, data?: Object }>}
 */
export async function getNoteById(noteId) {
  return apiClient.get(API_ENDPOINTS.NOTES.GET_BY_ID(noteId))
}

/**
 * Retrieves notes uploaded by a specific tutor
 * @param {string} tutorId
 * @returns {Promise<{ success: boolean, count: number, notes?: Array, data?: Array }>}
 */
export async function getNotesByTutor(tutorId) {
  return apiClient.get(API_ENDPOINTS.NOTES.BY_TUTOR(tutorId))
}

/**
 * Uploads a note file (PDF or Image for OCR) with metadata
 * @param {FormData} formData
 * @returns {Promise<{ success: boolean, message: string, note?: Object }>}
 */
export async function uploadNote(formData) {
  return apiClient.post(API_ENDPOINTS.NOTES.CREATE, formData)
}

/**
 * Submits a manual payment confirmation for a paid note.
 *
 * Sends a multipart/form-data payload with the transfer details and receipt
 * proof. The purchase starts as 'pending' and unlocks only after the selling
 * tutor or an admin verifies it.
 *
 * @param {string} noteId
 * @param {Object} confirmation
 * @param {string} confirmation.transactionRef - Transfer reference/SMS code.
 * @param {string} confirmation.paymentMethod - 'telebirr' | 'cbe' | 'boa' | 'other'.
 * @param {File} confirmation.receipt - Screenshot or PDF slip of the transfer.
 * @param {string} [confirmation.payerName] - Name shown on the transfer.
 * @param {string} [confirmation.payerPhone] - Payer phone number.
 * @returns {Promise<{ success: boolean, message: string, purchase?: Object }>}
 */
export async function purchaseNote(noteId, confirmation) {
  const formData = new FormData()
  formData.append('transactionRef', confirmation.transactionRef)
  formData.append('paymentMethod', confirmation.paymentMethod)
  if (confirmation.payerName) formData.append('payerName', confirmation.payerName)
  if (confirmation.payerPhone) formData.append('payerPhone', confirmation.payerPhone)
  formData.append('receipt', confirmation.receipt)
  return apiClient.post(API_ENDPOINTS.NOTES.PURCHASE(noteId), formData)
}

/**
 * Retrieves purchases awaiting verification across the authenticated tutor's notes
 * @param {{ status?: 'pending'|'completed'|'failed' }} [params]
 * @returns {Promise<{ success: boolean, count: number, purchases?: Array }>}
 */
export async function getIncomingPurchases(params = {}) {
  return apiClient.get(API_ENDPOINTS.NOTES.INCOMING_PURCHASES, { params })
}

/**
 * Verifies ('completed') or rejects ('failed') a student's manual payment.
 * Only the selling tutor or an admin may decide; completing grants download access.
 * @param {string} purchaseId
 * @param {'completed'|'failed'} status
 * @returns {Promise<{ success: boolean, message: string, purchase?: Object }>}
 */
export async function updatePurchaseStatus(purchaseId, status) {
  return apiClient.patch(API_ENDPOINTS.NOTES.PURCHASE_STATUS(purchaseId), { status })
}

/**
 * Retrieve a single purchase by ID (for tutor/admin review).
 * @param {string} purchaseId
 * @returns {Promise<{ success: boolean, purchase?: Object }>}
 */
export async function getPurchaseById(purchaseId) {
  return apiClient.get(API_ENDPOINTS.NOTES.PURCHASE_BY_ID(purchaseId))
}

/**
 * Retrieves the current user's purchased notes
 * @param {{ status?: string }} [params]
 * @returns {Promise<{ success: boolean, count: number, purchases?: Array }>}
 */
export async function getMyPurchases(params = {}) {
  return apiClient.get(API_ENDPOINTS.NOTES.MY_PURCHASES, { params })
}

/**
 * Updates a note by ID
 * @param {string} noteId
 * @param {FormData|Object} data
 * @returns {Promise<{ success: boolean, message: string, note?: Object }>}
 */
export async function updateNote(noteId, data) {
  return apiClient.put(API_ENDPOINTS.NOTES.UPDATE(noteId), data)
}

/**
 * Deletes a note by ID
 * @param {string} noteId
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function deleteNote(noteId) {
  return apiClient.delete(API_ENDPOINTS.NOTES.DELETE(noteId))
}

/**
 * Retrieves notes uploaded by the authenticated user
 * @param {string} [userId]
 * @returns {Promise<{ success: boolean, notes?: Array, data?: Array }>}
 */
export async function getMyUploadedNotes(userId) {
  if (userId) {
    return apiClient.get(API_ENDPOINTS.NOTES.BY_TUTOR(userId))
  }
  return apiClient.get(API_ENDPOINTS.NOTES.MY_NOTES)
}

