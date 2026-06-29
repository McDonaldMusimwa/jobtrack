import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import Login from '../Login'

// ── Router mock ──────────────────────────────────────────────
const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) =>
    createElement('a', { href: to }, children),
  useNavigate: () => mockNavigate,
}))

// ── useSignin mock ───────────────────────────────────────────
const mockMutate = vi.fn()
const signinState = {
  mutate: mockMutate,
  isPending: false,
  isError: false,
  error: null as Error | null,
}
vi.mock('@/feat/auth/useAuth', () => ({ useSignin: () => signinState }))

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient()
  return createElement(QueryClientProvider, { client: qc }, children)
}

beforeEach(() => {
  mockMutate.mockReset()
  mockNavigate.mockReset()
  signinState.isPending = false
  signinState.isError = false
  signinState.error = null
})

describe('Login page', () => {
  it('renders email field, password field, and submit button', () => {
    render(<Login />, { wrapper })
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /get started/i })).toBeInTheDocument()
  })

  it('renders a link to the sign-up page', () => {
    render(<Login />, { wrapper })
    const link = screen.getByRole('link', { name: /sign up/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/signup')
  })

  it('calls signin mutate with email and password on submit', async () => {
    const user = userEvent.setup()
    render(<Login />, { wrapper })

    await user.type(screen.getByPlaceholderText('Email'), 'jane@example.com')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: /get started/i }))

    expect(mockMutate).toHaveBeenCalledOnce()
    expect(mockMutate).toHaveBeenCalledWith(
      { email: 'jane@example.com', password: 'password123' },
      expect.any(Object),
    )
  })

  it('shows a loading label while the request is pending', () => {
    signinState.isPending = true
    render(<Login />, { wrapper })
    expect(screen.getByRole('button', { name: /signing in/i })).toBeInTheDocument()
  })

  it('shows the server error message when signin fails', () => {
    signinState.isError = true
    signinState.error = new Error('Invalid email or password')
    render(<Login />, { wrapper })
    expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
  })

  it('disables the submit button while pending', () => {
    signinState.isPending = true
    render(<Login />, { wrapper })
    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
  })

  it('toggles password visibility when the eye button is clicked', async () => {
    const user = userEvent.setup()
    render(<Login />, { wrapper })

    const input = screen.getByPlaceholderText('Password')
    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: /show password/i }))
    expect(input).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: /hide password/i }))
    expect(input).toHaveAttribute('type', 'password')
  })
})
