import apiClient from './client.js'
import { API_ENDPOINTS } from '../config/env.js'

/**
 * Asks the Felat (ፈላጥ) AI Study Assistant a question scoped to course or tutor notes,
 * or analyzes an attached document (PDF, Image, Text) via OCR and text extraction.
 * @param {{ question: string, tutorId?: string, file?: File }} payload
 * @returns {Promise<{ success: boolean, answer: string, grounded?: boolean, sources?: Array, matchedChunksCount?: number }>}
 */
export async function askFelatAi({ question, tutorId, file, conversationId, saveConversation }) {
  if (file) {
    const formData = new FormData()
    formData.append('question', question || 'Please analyze this attached document.')
    if (tutorId) formData.append('tutorId', tutorId)
    if (conversationId) formData.append('conversationId', conversationId)
    else if (saveConversation) formData.append('saveConversation', 'true')
    formData.append('file', file)
    return apiClient.post(API_ENDPOINTS.AI.ASK, formData)
  }

  return apiClient.post(API_ENDPOINTS.AI.ASK, {
    question,
    ...(tutorId ? { tutorId } : {}),
    ...(conversationId ? { conversationId } : { saveConversation: true }),
  })
}

/**
 * Lists the signed-in user's persisted AI conversations, newest first.
 * @returns {Promise<{ success: boolean, conversations: Array }>}
 */
export async function getAiConversations() {
  return apiClient.get(API_ENDPOINTS.AI.CONVERSATIONS)
}

/**
 * Fetches all messages of one of the user's AI conversations.
 * @param {string} conversationId
 * @returns {Promise<{ success: boolean, conversation: Object, messages: Array }>}
 */
export async function getAiConversationMessages(conversationId) {
  return apiClient.get(API_ENDPOINTS.AI.CONVERSATION_MESSAGES(conversationId))
}

/**
 * Deletes a persisted AI conversation and its messages.
 * @param {string} conversationId
 * @returns {Promise<{ success: boolean }>}
 */
export async function deleteAiConversation(conversationId) {
  return apiClient.delete(API_ENDPOINTS.AI.CONVERSATION(conversationId))
}
