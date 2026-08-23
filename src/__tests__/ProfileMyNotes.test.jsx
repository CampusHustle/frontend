import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ProfilePage from '../pages/ProfilePage.jsx'

vi.mock('../api/noteApi.js', () => ({
  deleteNote: vi.fn(() => Promise.resolve({ success: true, message: 'Note deleted' })),
  getMyUploadedNotes: vi.fn(() => Promise.resolve({ success: true, notes: [] })),
  getMyPurchases: vi.fn(() => Promise.resolve({ success: true, purchases: [] })),
  getIncomingPurchases: vi.fn(() => Promise.resolve({ success: true, count: 0, data: [] })),
}))

vi.mock('../api/bookingApi.js', () => ({
  getMyAvailability: vi.fn(() => Promise.resolve({ success: true, data: [] })),
  createAvailabilitySlot: vi.fn(() => Promise.resolve({ success: true })),
  deleteAvailabilitySlot: vi.fn(() => Promise.resolve({ success: true })),
  getMyPaymentVerifications: vi.fn(() => Promise.resolve({ success: true, data: [] })),
}))

describe('ProfileScreen My Notes Section (View, Edit, Delete)', () => {
  const initialUser = {
    id: 'u-1',
    name: 'Daniel Gidey',
    email: 'daniel.gidey@aau.edu.et',
    university: 'Addis Ababa University',
    department: 'Software Engineering',
    year: 'junior',
    bio: 'Passionate coding tutor and student.',
    hourlyRate: 30,
    skillsTeaching: ['React', 'Node.js'],
    skillsLearning: ['Python'],
    rating: { knowledge: 4.8, communication: 4.9, punctuality: 5.0, count: 12 },
    verified: true,
  }

  const sampleNotes = [
    {
      id: 101,
      title: 'Operating Systems System Calls Guide',
      course: 'CS 310',
      department: 'Computer Science',
      contentType: 'PDF Notes',
      price: '180 ETB',
      numericPrice: 180,
      description: 'Comprehensive walkthrough of fork, exec, and POSIX threads.',
    },
    {
      id: 102,
      title: 'Calculus III Quick Formula Cheat Sheet',
      course: 'MATH 203',
      department: 'Mathematics',
      contentType: 'Cheat Sheet',
      price: 'Free',
      numericPrice: 0,
      description: 'Double integrals, Stokes theorem, and vector gradients summary.',
    },
  ]

  it('renders the My Notes section below peer ratings with uploaded notes count and cards', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={sampleNotes} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    // Heading exists
    expect(screen.getByRole('heading', { name: /My Notes/i })).toBeInTheDocument()

    // Wait for notes to load
    expect(await screen.findByText('Operating Systems System Calls Guide')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()

    // Note titles and details
    expect(screen.getByText('CS 310')).toBeInTheDocument()
    expect(screen.getByText('180 ETB')).toBeInTheDocument()

    expect(screen.getByText('Calculus III Quick Formula Cheat Sheet')).toBeInTheDocument()
    expect(screen.getByText('MATH 203')).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()

    // Action buttons exist
    expect(screen.getByRole('button', { name: 'Edit Operating Systems System Calls Guide' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete Operating Systems System Calls Guide' })).toBeInTheDocument()
  })

  it('shows empty state when no notes have been uploaded', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={[]} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    expect(await screen.findByText(/No notes uploaded yet/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Upload Your First Note/i })).toBeInTheDocument()
  })

  it('calls edit handler with note payload when Edit button is clicked', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={sampleNotes} onNavigate={onNavigate} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    const editBtn = await screen.findByRole('button', { name: 'Edit Operating Systems System Calls Guide' })
    await user.click(editBtn)

    expect(onNavigate).toHaveBeenCalledWith('post-listing', {
      note: sampleNotes[0],
    })
  })

  it('opens confirmation modal on clicking Delete button and cancels smoothly', async () => {
    const user = userEvent.setup()

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={sampleNotes} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    // Delete modal initially closed
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    // Wait for notes to load, then click delete on first note
    const deleteBtn = await screen.findByRole('button', { name: 'Delete Operating Systems System Calls Guide' })
    await user.click(deleteBtn)

    // Confirmation dialog opens
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText(/Delete Note Material\?/i)).toBeInTheDocument()
    expect(within(dialog).getByText(/"Operating Systems System Calls Guide"/i)).toBeInTheDocument()

    // Click Cancel
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    // Dialog closes and note is preserved
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getByText('Operating Systems System Calls Guide')).toBeInTheDocument()
  })

  it('confirms note deletion in modal, removes note from list, and displays feedback toast', async () => {
    const user = userEvent.setup()
    const onDeleteNote = vi.fn()

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={sampleNotes} onDeleteNote={onDeleteNote} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    // Wait for notes to load, then click delete on first note
    const deleteBtn = await screen.findByRole('button', { name: 'Delete Operating Systems System Calls Guide' })
    await user.click(deleteBtn)

    const dialog = screen.getByRole('alertdialog')
    // Click confirm delete
    await user.click(within(dialog).getByRole('button', { name: /Yes, Delete/i }))

    // Dialog closes
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    // Deleted note is removed from display
    expect(screen.queryByText('Operating Systems System Calls Guide')).not.toBeInTheDocument()

    // Other note remains
    expect(screen.getByText('Calculus III Quick Formula Cheat Sheet')).toBeInTheDocument()

    // Callback fired
    expect(onDeleteNote).toHaveBeenCalledWith(101)

    // Success toast shown
    expect(screen.getByText('Note material deleted successfully!')).toBeInTheDocument()
  })

  it('filters uploaded notes in real-time when typing in search bar', async () => {
    const user = userEvent.setup()

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={sampleNotes} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    // Wait for notes to load
    await screen.findByText('Operating Systems System Calls Guide')

    const searchInput = screen.getByLabelText(/Search my notes/i)
    expect(screen.getByText('Calculus III Quick Formula Cheat Sheet')).toBeInTheDocument()

    // Filter for "Calculus"
    await user.type(searchInput, 'Calculus')
    expect(screen.getByText('Calculus III Quick Formula Cheat Sheet')).toBeInTheDocument()
    expect(screen.queryByText('Operating Systems System Calls Guide')).not.toBeInTheDocument()

    // Filter with no match
    await user.clear(searchInput)
    await user.type(searchInput, 'NonExistentSubject')
    expect(await screen.findByText(/No notes found matching "NonExistentSubject"/i)).toBeInTheDocument()
  })

  it('only displays notes authored by the current user and ignores other users notes', async () => {
    const mixedNotes = [
      {
        id: 201,
        title: 'Daniel Personal Study Notes',
        course: 'CS 101',
        authorName: 'Daniel Gidey',
        price: 'Free',
      },
      {
        id: 202,
        title: 'Stranger External Material',
        course: 'BIO 100',
        authorName: 'Dr. Someone Else',
        authorId: 'other-user-999',
        price: '500 ETB',
      },
    ]

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={initialUser} userNotes={mixedNotes} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    // Wait for notes to load
    expect(await screen.findByText('Daniel Personal Study Notes')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit Daniel Personal Study Notes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete Daniel Personal Study Notes' })).toBeInTheDocument()

    // Other user's note is filtered out
    expect(screen.queryByText('Stranger External Material')).not.toBeInTheDocument()
  })

  it('renders My Notes section positionally directly below the Availability section', () => {
    const tutorUser = { ...initialUser, role: 'tutor' }
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ProfilePage user={tutorUser} userNotes={sampleNotes} />
        </MemoryRouter>
      </QueryClientProvider>
    )

    const availabilityRegion = screen.getByRole('region', { name: /Tutor Availability Management/i })
    const myNotesHeading = screen.getByRole('heading', { name: /My Notes/i })

    expect(availabilityRegion).toBeInTheDocument()
    expect(myNotesHeading).toBeInTheDocument()

    // Assert Availability section comes before My Notes heading in DOM order
    const positionCheck = availabilityRegion.compareDocumentPosition(myNotesHeading)
    expect(Boolean(positionCheck & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
  })
})
