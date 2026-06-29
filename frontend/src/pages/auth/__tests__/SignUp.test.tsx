import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import SignUp from '../SignUp'

// ── Router mock ──────────────────────────────────────────────
const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) =>
    createElement('a', { href: to }, children),
  useNavigate: () => mockNavigate,
}))

// ── useSignup mock ───────────────────────────────────────────
const mockMutate = vi.fn()
const signupState = {
  mutate: mockMutate,
  isPending: false,
  isError: false,
  error: null as Error | null,
}
vi.mock('@/feat/auth/useAuth', () => ({ useSignup: () => signupState }))

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient()
  return createElement(QueryClientProvider, { client: qc }, children)
}

beforeEach(() => {
  mockMutate.mockReset()
  mockNavigate.mockReset()
  signupState.isPending = false
  signupState.isError = false
  signupState.error = null
})

describe('SignUp page', () => {
  it('renders all four fields and the submit button', () => {
    render(<SignUp />, { wrapper })
    expect(screen.getByPlaceholderText('Full name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/^Password/)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Confirm password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('renders a link back to the sign-in page', () => {
    render(<SignUp />, { wrapper })
    const link = screen.getByRole('link', { name: /sign in/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/')
  })

  it('calls signup mutate with correct values on valid submit', async () => {
    const user = userEvent.setup()
    render(<SignUp />, { wrapper })

    await user.type(screen.getByPlaceholderText('Full name'), 'Jane Doe')
    await user.type(screen.getByPlaceholderText('Email'), 'jane@example.com')
    await user.type(screen.getByPlaceholderText(/^Password/), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'password123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(mockMutate).toHaveBeenCalledOnce()
    expect(mockMutate).toHaveBeenCalledWith(
      { fullname: 'Jane Doe', email: 'jane@example.com', password: 'password123' },
      expect.any(Object),
    )
  })

  it('shows a client-side error and does NOT call mutate when passwords do not match', async () => {
    const user = userEvent.setup()
    render(<SignUp />, { wrapper })

    await user.type(screen.getByPlaceholderText('Full name'), 'Jane Doe')
    await user.type(screen.getByPlaceholderText('Email'), 'jane@example.com')
    await user.type(screen.getByPlaceholderText(/^Password/), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'different456')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    expect(mockMutate).not.toHaveBeenCalled()
  })

  it('shows a loading label while the request is pending', () => {
    signupState.isPending = true
    render(<SignUp />, { wrapper })
    expect(screen.getByRole('button', { name: /creating account/i })).toBeInTheDocument()
  })

  it('shows the API error message on failure', () => {
    signupState.isError = true
    signupState.error = new Error('An account with that email already exists')
    render(<SignUp />, { wrapper })
    expect(screen.getByText(/already exists/i)).toBeInTheDocument()
  })

  it('disables the submit button while pending', () => {
    signupState.isPending = true
    render(<SignUp />, { wrapper })
    expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled()
  })
})
