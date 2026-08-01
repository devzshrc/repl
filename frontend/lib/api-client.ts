export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000").replace(/\/$/, "")

type ApiErrorPayload = {
  message?: string
  error?: string | { message?: string }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...init?.headers,
      },
    })
  } catch {
    throw new ApiError("Backend unavailable. Check that API server is running.", 0)
  }

  const payload = (await response.json().catch(() => null)) as ApiErrorPayload | T | null

  if (!response.ok) {
    const errorPayload = payload as ApiErrorPayload | null
    const nestedMessage = typeof errorPayload?.error === "object" ? errorPayload.error.message : errorPayload?.error
    throw new ApiError(
      errorPayload?.message ?? nestedMessage ?? "Request failed.",
      response.status,
    )
  }

  return payload as T
}
