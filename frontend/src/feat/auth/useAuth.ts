import { useMutation } from '@tanstack/react-query'

export interface AuthUser {
  id: string
  fullname: string
  email: string
  created_at: string
  updated_at: string
}

interface AuthResponse {
  user: AuthUser
  token: string
}

interface SigninPayload {
  email: string
  password: string
}

interface SignupPayload {
  fullname: string
  email: string
  password: string
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  // Read as text first — an empty body or HTML error page from the proxy
  // would cause JSON.parse to throw "Unexpected end of JSON input"
  const text = await res.text()
  let data: Record<string, unknown> = {}

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(
        `Server returned an unexpected response (${res.status} ${res.statusText})`,
      )
    }
  }

  if (!res.ok) {
    throw new Error((data.message as string) ?? `Request failed with status ${res.status}`)
  }

  return data as T
}

export const TOKEN_KEY = 'jt_token'

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function useSignin() {
  return useMutation<AuthResponse, Error, SigninPayload>({
    mutationFn: (payload) => post('/api/auth/signin', payload),
    onSuccess: ({ token }) => saveToken(token),
  })
}

export function useSignup() {
  return useMutation<AuthResponse, Error, SignupPayload>({
    mutationFn: (payload) => post('/api/auth/signup', payload),
    onSuccess: ({ token }) => saveToken(token),
  })
}
