export class ApiError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ApiError';
  }
}

export function normalizeApiError(error: unknown, fallbackMessage: string): ApiError {
  if (error instanceof ApiError) return error;

  const message = error instanceof Error && error.message
    ? error.message
    : fallbackMessage;

  return new ApiError(message, { cause: error });
}

export async function handleApiCall<T>(
  operation: () => Promise<T>,
  fallbackMessage: string,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw normalizeApiError(error, fallbackMessage);
  }
}
