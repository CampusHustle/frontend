import { QueryClient } from '@tanstack/react-query'

/**
 * Shared QueryClient for TanStack Query.
 *
 * Session-scoped caching: data is fetched once per login and reused while
 * navigating between screens. Cached data lives until logout, where
 * queryClient.clear() wipes everything (see App.jsx handleConfirmLogout).
 * Mutations that change server data must invalidate the affected keys via
 * queryClient.invalidateQueries so users never see stale content.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: true,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
})

export const queryKeys = {
  notes: (params) => ['notes', params ?? null],
  note: (id) => ['note', id],
  myNotes: (userId) => ['my-notes', userId ?? 'me'],
  incomingPurchases: () => ['purchases', 'incoming'],
  tutors: (params) => ['tutors', params ?? null],
  skillTags: () => ['skill-tags'],
  bookings: (userId) => ['bookings', userId ?? 'me'],
}
