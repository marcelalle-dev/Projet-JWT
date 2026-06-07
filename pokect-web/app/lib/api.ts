const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

type ApiErrorPayload = {
  message?: string | string[];
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const getErrorMessage = (payload: ApiErrorPayload, fallback: string) => {
  if (Array.isArray(payload.message)) {
    return payload.message.join(', ');
  }

  if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
    return payload.message;
  }

  return fallback;
};

export const postJson = async <TResponse>(
  path: string,
  body: Record<string, unknown>,
): Promise<TResponse> => {
  // Appels publics (login/register/forgot-password)
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload;

  if (!response.ok) {
    // Normalise les erreurs backend pour l'UI
    throw new ApiError(getErrorMessage(payload, 'Une erreur est survenue.'), response.status);
  }

  return payload as TResponse;
};

export const getWithAuth = async <TResponse>(
  path: string,
  accessToken: string,
): Promise<TResponse> => {
  // Appels protégés avec JWT
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload;
    throw new ApiError(getErrorMessage(payload, 'Session invalide.'), response.status);
  }

  return response.json() as Promise<TResponse>;
};