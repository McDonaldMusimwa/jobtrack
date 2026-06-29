import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { useSignin, useSignup, getToken, clearToken, TOKEN_KEY } from '../useAuth'

const mockFetch = vi.fn()
global.fetch = mockFetch

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return createElement(QueryClientProvider, { client: qc }, children)
}

function makeResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    statusText: ok ? 'OK' : 'Bad Request',
    text: () => Promise.resolve(JSON.stringify(body)),
  }
}

beforeEach(() => {
  clearToken()
  mockFetch.mockReset()
})

// ─────────────────────────────────────────────────────────────
// useSignin
// ─────────────────────────────────────────────────────────────
describe('useSignin', () => {
  it('calls POST /api/auth/signin with the correct body', async () => {
    mockFetch.mockResolvedValueOnce(makeResponse({ user: {}, token: 'tok' }))

    const { result } = renderHook(() => useSignin(), { wrapper })
    result.current.mutate({ email: 'a@b.com', password: 'pass1234' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/auth/signin',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.com', password: 'pass1234' }),
      }),
    )
  })

  it('saves the token to localStorage on success', async () => {
    mockFetch.mockResolvedValueOnce(makeResponse({ user: {}, token: 'my-token' }))

    const { result } = renderHook(() => useSignin(), { wrapper })
    result.current.mutate({ email: 'a@b.com', password: 'pass1234' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(getToken()).toBe('my-token')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('my-token')
  })

  it('surfaces the error message from the server on failure', async () => {
    mockFetch.mockResolvedValueOnce(
      makeResponse({ message: 'Invalid email or password' }, false, 401),
    )

    const { result } = renderHook(() => useSignin(), { wrapper })
    result.current.mutate({ email: 'a@b.com', password: 'wrong' })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toBe('Invalid email or password')
  })

  it('throws a descriptive error when the response body is not JSON', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      text: () => Promise.resolve('<html>Bad Gateway</html>'),
    })

    const { result } = renderHook(() => useSignin(), { wrapper })
    result.current.mutate({ email: 'a@b.com', password: 'pass' })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toMatch(/unexpected response/)
  })
})

// ─────────────────────────────────────────────────────────────
// useSignup
// ─────────────────────────────────────────────────────────────
describe('useSignup', () => {
  it('calls POST /api/auth/signup with the correct body', async () => {
    mockFetch.mockResolvedValueOnce(makeResponse({ user: {}, token: 'tok' }))

    const { result } = renderHook(() => useSignup(), { wrapper })
    result.current.mutate({ fullname: 'Jane', email: 'a@b.com', password: 'pass1234' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/auth/signup',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ fullname: 'Jane', email: 'a@b.com', password: 'pass1234' }),
      }),
    )
  })

  it('saves the token on success', async () => {
    mockFetch.mockResolvedValueOnce(makeResponse({ user: {}, token: 'signup-token' }))

    const { result } = renderHook(() => useSignup(), { wrapper })
    result.current.mutate({ fullname: 'Jane', email: 'a@b.com', password: 'pass1234' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(getToken()).toBe('signup-token')
  })

  it('surfaces a 409 conflict message', async () => {
    mockFetch.mockResolvedValueOnce(
      makeResponse({ message: 'An account with that email already exists' }, false, 409),
    )

    const { result } = renderHook(() => useSignup(), { wrapper })
    result.current.mutate({ fullname: 'Jane', email: 'a@b.com', password: 'pass1234' })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toMatch(/already exists/)
  })
})
