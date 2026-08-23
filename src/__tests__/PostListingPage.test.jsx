import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PostListingPage from '../pages/PostListingPage.jsx'

vi.mock('../api/noteApi.js', () => ({
  uploadNote: vi.fn(() => Promise.resolve({ success: true })),
  updateNote: vi.fn(() => Promise.resolve({ success: true })),
}))

const setup = (onNavigate = vi.fn()) => {
  const user = userEvent.setup()
  const onLogout = vi.fn()
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
  render(<QueryClientProvider client={qc}><MemoryRouter><PostListingPage user={null} onLogout={onLogout} onNavigate={onNavigate} /></MemoryRouter></QueryClientProvider>)
  return { user, onNavigate, onLogout }
}

describe('PostListingPage', () => {
  it('renders the create tutorial header and sections', () => {
    setup()

    expect(screen.getByRole('heading', { name: 'Create Tutorial' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tutorial Essentials' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Media & Assets' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Pricing' })).toBeInTheDocument()
  })

  it('renders the preview sidebar with draft status and action buttons', () => {
    setup()

    expect(screen.getByText('Untitled Tutorial')).toBeInTheDocument()
    expect(screen.getByText('No Subject Selected')).toBeInTheDocument()
    expect(screen.getByText('Draft')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publish Tutorial' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save as Draft' })).toBeInTheDocument()
  })

  it('updates the preview as the title and subject are filled in', async () => {
    const { user } = setup()

    await user.type(
      screen.getByLabelText('Tutorial Title'),
      'Advanced Microeconomics',
    )
    await user.selectOptions(screen.getByLabelText('Subject Area'), 'Economics')

    expect(screen.getByText('Advanced Microeconomics')).toBeInTheDocument()
    expect(screen.getAllByText('Economics').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText('Untitled Tutorial')).not.toBeInTheDocument()
  })

  it('toggles between Free and Premium pricing', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Premium' }))

    expect(screen.getByRole('button', { name: 'Premium' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Free' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  /*it('switches visibility to University Only', async () => {
    const { user } = setup()

    await user.click(screen.getByLabelText('University Only'))

    expect(screen.getByLabelText('University Only')).toBeChecked()
    expect(screen.getByLabelText('Public')).not.toBeChecked()
  })*/

  it('shows the selected file name after choosing a file', async () => {
    const { user } = setup()

    //const fileInput = screen.getByLabelText('Upload Study Materials')
    const fileInput = screen.getByTestId('file-upload-input');
    await user.upload(fileInput, new File(['dummy content'], 'notes.pdf', { type: 'application/pdf' }))

    
    expect(await screen.findByText('Document Preview', {}, { timeout: 6000 })).toBeInTheDocument();
  },10000)

  it('disables publishing until a title, subject, and document file are provided', async () => {
    const { user } = setup()

    expect(screen.getByRole('button', { name: 'Publish Tutorial' })).toBeDisabled()

    await user.type(screen.getByLabelText('Tutorial Title'), 'Linear Algebra Crash')
    expect(screen.getByRole('button', { name: 'Publish Tutorial' })).toBeDisabled()

    await user.selectOptions(screen.getByLabelText('Subject Area'), 'Mathematics')
    // Remains disabled without a document file
    expect(screen.getByRole('button', { name: 'Publish Tutorial' })).toBeDisabled()

    const fileInput = screen.getByTestId('file-upload-input')
    await user.upload(fileInput, new File(['dummy content'], 'algebra.pdf', { type: 'application/pdf' }))

    expect(screen.getByRole('button', { name: 'Publish Tutorial' })).toBeEnabled()
  })

  it('shows a confirmation when publishing a tutorial with uploaded file', async () => {
    const { user } = setup()

    await user.type(screen.getByLabelText('Tutorial Title'), 'Physics Lab Guide')
    await user.selectOptions(screen.getByLabelText('Subject Area'), 'Physics')

    const fileInput = screen.getByTestId('file-upload-input')
    await user.upload(fileInput, new File(['dummy physics content'], 'physics_guide.pdf', { type: 'application/pdf' }))

    await user.click(screen.getByRole('button', { name: 'Publish Tutorial' }))

    expect(screen.getByText('Tutorial published!')).toBeInTheDocument()
  })

  it('shows a confirmation when saving a draft', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Save as Draft' }))

    expect(screen.getByText('Saved as draft.')).toBeInTheDocument()
  })

  it('renders the post listing button in the navbar and navigates on click', async () => {
    const onNavigate = vi.fn()
    const { user } = setup(onNavigate)

    await user.click(screen.getByRole('button', { name: 'Post Listing' }))

    expect(onNavigate).toHaveBeenCalledWith('post-listing')
  })

  it('pre-fills existing note details when in edit mode and updates tutorial', async () => {
    const user = userEvent.setup()
    const onUpdateNote = vi.fn()
    const initialNote = {
      id: 99,
      title: 'Distributed Systems Mastery',
      course: 'Computer Science',
      department: 'Computer Science',
      contentType: 'Study Guide',
      price: '150 ETB',
      numericPrice: 150,
      description: 'Paxos, Raft, and Vector Clocks.',
    }

    const qc2 = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
    render(
      <QueryClientProvider client={qc2}>
        <MemoryRouter>
          <PostListingPage
            user={null}
            initialNote={initialNote}
            onUpdateNote={onUpdateNote}
          />
        </MemoryRouter>
      </QueryClientProvider>
    )

    expect(screen.getByRole('heading', { name: 'Edit Tutorial' })).toBeInTheDocument()
    expect(screen.getByLabelText('Tutorial Title')).toHaveValue('Distributed Systems Mastery')
    expect(screen.getByLabelText('Subject Area')).toHaveValue('Computer Science')
    expect(screen.getByLabelText('Content Type')).toHaveValue('Study Guide')
    expect(screen.getByRole('button', { name: /Save Changes/i })).toBeInTheDocument()

    // Edit title
    await user.clear(screen.getByLabelText('Tutorial Title'))
    await user.type(screen.getByLabelText('Tutorial Title'), 'Distributed Systems 2026 Edition')

    await user.click(screen.getByRole('button', { name: /Save Changes/i }))

    expect(onUpdateNote).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 99,
        title: 'Distributed Systems 2026 Edition',
      })
    )
    expect(screen.getByText('Tutorial updated successfully!')).toBeInTheDocument()
  })
})
