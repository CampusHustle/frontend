/**
 * CampusHustle Admin Mock Service Layer
 * 
 * Simulates REST API endpoints with realistic network delays (300-500ms),
 * full in-memory state mutations, pagination, filtering, and sorting.
 * 
 * Handoff Note:
 * Each function below documents the intended real backend API contract (HTTP method, route, request/response shape).
 * To replace mock data with real API calls, swap this file's implementations with apiClient calls.
 */

import {
  INITIAL_MOCK_USERS,
  INITIAL_MOCK_REPORTS,
  INITIAL_MOCK_AUDIT_LOGS,
  INITIAL_MOCK_DELETION_REQUESTS,
} from './adminMockData'

// In-memory store
let mockUsers = [...INITIAL_MOCK_USERS]
let mockReports = [...INITIAL_MOCK_REPORTS]
let mockAuditLogs = [...INITIAL_MOCK_AUDIT_LOGS]
let mockDeletionRequests = [...INITIAL_MOCK_DELETION_REQUESTS]
let shouldSimulateError = false

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Toggle simulated error state for testing UI error and retry flows.
 */
export function setSimulatedError(enabled) {
  shouldSimulateError = enabled
}

export function isSimulatedErrorEnabled() {
  return shouldSimulateError
}

/**
 * Helper to derive user status according to contract:
 * isDeleted -> 'deleted'
 * isBlocked / blockedAt -> 'blocked'
 * suspendedUntil > now -> 'suspended'
 * else -> 'active'
 */
export function deriveUserStatus(user) {
  if (!user) return 'active'
  if (user.isDeleted) return 'deleted'
  if (user.isBlocked || user.blockedAt) return 'blocked'
  if (user.suspendedUntil && new Date(user.suspendedUntil).getTime() > Date.now()) {
    return 'suspended'
  }
  return 'active'
}

/**
 * API Contract: GET /api/admin/users
 * Query params: { role, status, search, department, page, limit, sortBy, sortOrder }
 * Response: { data: User[], pagination: { page, limit, total, totalPages } }
 */
export async function getUsers(params = {}) {
  await delay()
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to fetch users.')
  }

  const {
    role = 'all',
    status = 'all',
    search = '',
    department = 'all',
    page = 1,
    limit = 8,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params

  let filtered = [...mockUsers]

  // Filter by role (student | tutor)
  if (role && role.toLowerCase() !== 'all') {
    filtered = filtered.filter((u) => u.role.toLowerCase() === role.toLowerCase())
  }

  // Filter by department
  if (department && department.toLowerCase() !== 'all') {
    filtered = filtered.filter((u) => u.department.toLowerCase() === department.toLowerCase())
  }

  // Filter by derived status (active | suspended | blocked | deleted)
  if (status && status.toLowerCase() !== 'all') {
    filtered = filtered.filter((u) => deriveUserStatus(u) === status.toLowerCase())
  }

  // Search by name, email, department, university
  if (search && search.trim()) {
    const q = search.trim().toLowerCase()
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q) ||
        u.university?.toLowerCase().includes(q)
    )
  }

  // Sorting
  filtered.sort((a, b) => {
    let valA = a[sortBy] || ''
    let valB = b[sortBy] || ''
    if (sortBy === 'rating') {
      valA = a.rating?.knowledge || 0
      valB = b.rating?.knowledge || 0
    }
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1
    return 0
  })

  const total = filtered.length
  const totalPages = Math.ceil(total / limit) || 1
  const start = (page - 1) * limit
  const data = filtered.slice(start, start + limit)

  return {
    data,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages,
    },
  }
}

/**
 * API Contract: GET /api/admin/users/:id
 * Response: { data: User, actionHistory: SuspensionAction[] }
 */
export async function getUserById(id) {
  await delay()
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to fetch user details.')
  }

  const user = mockUsers.find((u) => u.id === id)
  if (!user) {
    const err = new Error('User not found')
    err.status = 404
    throw err
  }

  const actionHistory = mockAuditLogs.filter((a) => a.targetUserId === id)
  return { data: user, actionHistory }
}

/**
 * API Contract: POST /api/admin/users/:id/suspend
 * Body: { durationDays: number, reason: string, linkedReportId?: string }
 * Response: { data: User }
 */
export async function suspendUser(id, payload = {}) {
  await delay(450)
  const { durationDays = 7, reason = 'Administrative suspension', linkedReportId = null } = payload

  const userIndex = mockUsers.findIndex((u) => u.id === id)
  if (userIndex === -1) {
    throw new Error('User not found')
  }

  const user = mockUsers[userIndex]
  if (user.isBlocked) {
    const err = new Error('User is already blocked. Unblock the user before applying temporary suspension.')
    err.status = 409
    err.code = 'ALREADY_BLOCKED'
    throw err
  }

  const untilDate = new Date()
  untilDate.setDate(untilDate.getDate() + Number(durationDays))

  const updatedUser = {
    ...user,
    suspendedUntil: untilDate.toISOString(),
    suspensionReason: reason,
    updatedAt: new Date().toISOString(),
  }

  mockUsers[userIndex] = updatedUser

  // Record audit log
  const newAction = {
    id: `act-${Date.now()}`,
    targetUserId: id,
    actionType: 'suspend',
    reason,
    durationDays: Number(durationDays),
    linkedReportId: linkedReportId || null,
    performedByAdminId: 'usr-admin-mock',
    performedByAdminName: 'Mock Admin',
    createdAt: new Date().toISOString(),
  }
  mockAuditLogs = [newAction, ...mockAuditLogs]

  return { data: updatedUser }
}

/**
 * API Contract: POST /api/admin/users/:id/unsuspend
 * Response: { data: User }
 */
export async function unsuspendUser(id) {
  await delay(400)
  const userIndex = mockUsers.findIndex((u) => u.id === id)
  if (userIndex === -1) throw new Error('User not found')

  const user = mockUsers[userIndex]
  const updatedUser = {
    ...user,
    suspendedUntil: null,
    suspensionReason: null,
    updatedAt: new Date().toISOString(),
  }

  mockUsers[userIndex] = updatedUser

  const newAction = {
    id: `act-${Date.now()}`,
    targetUserId: id,
    actionType: 'unsuspend',
    reason: 'Suspension lifted by administrator.',
    durationDays: null,
    linkedReportId: null,
    performedByAdminId: 'usr-admin-mock',
    performedByAdminName: 'Mock Admin',
    createdAt: new Date().toISOString(),
  }
  mockAuditLogs = [newAction, ...mockAuditLogs]

  return { data: updatedUser }
}

/**
 * API Contract: POST /api/admin/users/:id/block
 * Body: { reason: string, linkedReportId?: string }
 * Response: { data: User }
 */
export async function blockUser(id, payload = {}) {
  await delay(450)
  const { reason = 'Account blocked by moderation administrator', linkedReportId = null } = payload

  const userIndex = mockUsers.findIndex((u) => u.id === id)
  if (userIndex === -1) throw new Error('User not found')

  const user = mockUsers[userIndex]
  const updatedUser = {
    ...user,
    isBlocked: true,
    blockedAt: new Date().toISOString(),
    blockReason: reason,
    suspendedUntil: null, // Block supersedes temporary suspension
    suspensionReason: null,
    updatedAt: new Date().toISOString(),
  }

  mockUsers[userIndex] = updatedUser

  const newAction = {
    id: `act-${Date.now()}`,
    targetUserId: id,
    actionType: 'block',
    reason,
    durationDays: null,
    linkedReportId: linkedReportId || null,
    performedByAdminId: 'usr-admin-mock',
    performedByAdminName: 'Mock Admin',
    createdAt: new Date().toISOString(),
  }
  mockAuditLogs = [newAction, ...mockAuditLogs]

  return { data: updatedUser }
}

/**
 * API Contract: POST /api/admin/users/:id/unblock
 * Response: { data: User }
 */
export async function unblockUser(id) {
  await delay(400)
  const userIndex = mockUsers.findIndex((u) => u.id === id)
  if (userIndex === -1) throw new Error('User not found')

  const user = mockUsers[userIndex]
  const updatedUser = {
    ...user,
    isBlocked: false,
    blockedAt: null,
    blockReason: null,
    updatedAt: new Date().toISOString(),
  }

  mockUsers[userIndex] = updatedUser

  const newAction = {
    id: `act-${Date.now()}`,
    targetUserId: id,
    actionType: 'unblock',
    reason: 'Account unblocked by administrator.',
    durationDays: null,
    linkedReportId: null,
    performedByAdminId: 'usr-admin-mock',
    performedByAdminName: 'Mock Admin',
    createdAt: new Date().toISOString(),
  }
  mockAuditLogs = [newAction, ...mockAuditLogs]

  return { data: updatedUser }
}

/**
 * API Contract: DELETE /api/admin/users/:id
 * Body: { reason?: string }
 * Response: { success: true, message: string }
 */
export async function deleteUser(id, payload = {}) {
  await delay(500)
  const userIndex = mockUsers.findIndex((u) => u.id === id)
  if (userIndex === -1) throw new Error('User not found')

  const user = mockUsers[userIndex]
  mockUsers[userIndex] = {
    ...user,
    isDeleted: true,
    status: 'deleted',
    updatedAt: new Date().toISOString(),
  }

  return { success: true, message: `User ${user.name} has been marked as deleted.` }
}

/**
 * API Contract: GET /api/admin/reports
 * Query params: { status, reason, reportedUserId, page, limit }
 * Response: { data: Report[], pagination: { page, limit, total, totalPages } }
 */
export async function getReports(params = {}) {
  await delay()
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to fetch reports.')
  }

  const { status = 'all', reason = 'all', reportedUserId = null, page = 1, limit = 6 } = params

  let filtered = [...mockReports]

  if (status && status.toLowerCase() !== 'all') {
    filtered = filtered.filter((r) => r.status.toLowerCase() === status.toLowerCase())
  }

  if (reason && reason.toLowerCase() !== 'all') {
    filtered = filtered.filter((r) => r.reason.toLowerCase() === reason.toLowerCase())
  }

  if (reportedUserId) {
    filtered = filtered.filter((r) => r.reportedUserId === reportedUserId)
  }

  const total = filtered.length
  const totalPages = Math.ceil(total / limit) || 1
  const start = (page - 1) * limit
  const data = filtered.slice(start, start + limit)

  return {
    data,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages,
    },
  }
}

/**
 * API Contract: GET /api/admin/reports/:id
 * Response: { data: Report, reportHistory: Report[] }
 */
export async function getReportById(id) {
  await delay()
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to fetch report details.')
  }

  const report = mockReports.find((r) => r.id === id)
  if (!report) {
    const err = new Error('Report ticket not found')
    err.status = 404
    throw err
  }

  const reportHistory = mockReports.filter(
    (r) => r.reportedUserId === report.reportedUserId && r.id !== id
  )

  return { data: report, reportHistory }
}

/**
 * API Contract: POST /api/admin/reports/:id/review
 * Body: { status: string, resolutionNote: string, action: 'none' | 'suspended' | 'blocked', durationDays?: number, reason?: string }
 * Response: { data: Report }
 */
export async function reviewReport(id, payload = {}) {
  await delay(500)
  const {
    status = 'action_taken',
    resolutionNote = '',
    action = 'none',
    durationDays = 7,
    reason = '',
  } = payload

  const reportIndex = mockReports.findIndex((r) => r.id === id)
  if (reportIndex === -1) throw new Error('Report ticket not found')

  const report = mockReports[reportIndex]

  // Execute requested action on the reported user
  if (action === 'suspended' && report.reportedUserId) {
    await suspendUser(report.reportedUserId, {
      durationDays,
      reason: resolutionNote || reason || `Suspension resulting from report ticket ${id}`,
      linkedReportId: id,
    })
  } else if (action === 'blocked' && report.reportedUserId) {
    await blockUser(report.reportedUserId, {
      reason: resolutionNote || reason || `Account block resulting from report ticket ${id}`,
      linkedReportId: id,
    })
  }

  const updatedReport = {
    ...report,
    status,
    resolutionNote: resolutionNote || null,
    resultingAction: action || null,
    reviewedAt: new Date().toISOString(),
  }

  mockReports[reportIndex] = updatedReport
  return { data: updatedReport }
}

/**
 * API Contract: GET /api/admin/deletion-requests
 * Query params: { status, requesterRole, page, limit }
 * Response: { data: DeletionRequest[], pagination: { page, limit, total, totalPages } }
 */
export async function getDeletionRequests(params = {}) {
  await delay()
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to fetch deletion requests.')
  }

  const { status = 'all', requesterRole = 'all', page = 1, limit = 6 } = params

  let filtered = [...mockDeletionRequests]

  if (status && status.toLowerCase() !== 'all') {
    filtered = filtered.filter((d) => d.status.toLowerCase() === status.toLowerCase())
  }

  if (requesterRole && requesterRole.toLowerCase() !== 'all') {
    filtered = filtered.filter(
      (d) => d.requesterRole.toLowerCase() === requesterRole.toLowerCase()
    )
  }

  const total = filtered.length
  const totalPages = Math.ceil(total / limit) || 1
  const start = (page - 1) * limit
  const data = filtered.slice(start, start + limit)

  return {
    data,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages,
    },
  }
}

/**
 * API Contract: POST /api/admin/deletion-requests/:id/approve
 * Response: { data: DeletionRequest }
 */
export async function approveDeletionRequest(id) {
  await delay(450)
  const reqIndex = mockDeletionRequests.findIndex((d) => d.id === id)
  if (reqIndex === -1) throw new Error('Deletion request not found')

  const request = mockDeletionRequests[reqIndex]

  // Mark the user as deleted in the user store
  if (request.requestedByUserId) {
    const userIndex = mockUsers.findIndex((u) => u.id === request.requestedByUserId)
    if (userIndex !== -1) {
      mockUsers[userIndex] = {
        ...mockUsers[userIndex],
        isDeleted: true,
        status: 'deleted',
        updatedAt: new Date().toISOString(),
      }
    }
  }

  const updatedReq = {
    ...request,
    status: 'approved',
    decidedAt: new Date().toISOString(),
  }

  mockDeletionRequests[reqIndex] = updatedReq
  return { data: updatedReq }
}

/**
 * API Contract: POST /api/admin/deletion-requests/:id/reject
 * Body: { rejectionNote: string }
 * Response: { data: DeletionRequest }
 */
export async function rejectDeletionRequest(id, payload = {}) {
  await delay(450)
  const { rejectionNote = 'Deletion request rejected by administrator.' } = payload

  const reqIndex = mockDeletionRequests.findIndex((d) => d.id === id)
  if (reqIndex === -1) throw new Error('Deletion request not found')

  const request = mockDeletionRequests[reqIndex]
  const updatedReq = {
    ...request,
    status: 'rejected',
    rejectionNote,
    decidedAt: new Date().toISOString(),
  }

  mockDeletionRequests[reqIndex] = updatedReq
  return { data: updatedReq }
}

/**
 * API Contract: GET /api/admin/dashboard/stats
 * Response: { totalUsers, studentCount, tutorCount, pendingReports, pendingDeletions, activeSuspensions, totalBlocked }
 */
export async function getDashboardStats() {
  await delay(250)
  if (shouldSimulateError) {
    throw new Error('Simulated network error: Failed to load dashboard stats.')
  }

  const totalUsers = mockUsers.filter((u) => !u.isDeleted).length
  const studentCount = mockUsers.filter((u) => u.role === 'student' && !u.isDeleted).length
  const tutorCount = mockUsers.filter((u) => u.role === 'tutor' && !u.isDeleted).length
  const pendingReports = mockReports.filter(
    (r) => r.status === 'pending' || r.status === 'under_review'
  ).length
  const pendingDeletions = mockDeletionRequests.filter((d) => d.status === 'pending').length
  const activeSuspensions = mockUsers.filter((u) => deriveUserStatus(u) === 'suspended').length
  const totalBlocked = mockUsers.filter((u) => deriveUserStatus(u) === 'blocked').length

  return {
    totalUsers,
    studentCount,
    tutorCount,
    pendingReports,
    pendingDeletions,
    activeSuspensions,
    totalBlocked,
    recentReports: mockReports.slice(0, 4),
    recentDeletions: mockDeletionRequests.slice(0, 3),
    recentAuditLogs: mockAuditLogs.slice(0, 5),
  }
}
