import { ApiError, kindFromStatus } from './apiError';
import { apiConfig } from './config';

export interface RequestOptions {
  signal?: AbortSignal;
  /** Skip the browser cache. The API lets responses be cached for 60 seconds. */
  fresh?: boolean;
}

/**
 * The only function in the app that calls fetch. It is GET-only on purpose:
 * the API is read-only and there is no way to pass another method.
 */
export async function getJson(path: string, options: RequestOptions = {}): Promise<unknown> {
  if (!apiConfig.key) throw new ApiError('config');

  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (options.signal?.aborted) cancel();
  options.signal?.addEventListener('abort', cancel);

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, apiConfig.timeoutMs);

  try {
    const response = await fetch(`${apiConfig.baseUrl}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json', [apiConfig.authHeader]: apiConfig.key },
      signal: controller.signal,
      cache: options.fresh ? 'reload' : 'default',
    });
    if (!response.ok) throw new ApiError(kindFromStatus(response.status), response.status);

    const body = await response.text();
    try {
      return JSON.parse(body);
    } catch {
      throw new ApiError('invalid-response', response.status);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (timedOut) throw new ApiError('timeout');
    if (options.signal?.aborted) throw error; // Replaced by a newer request.
    throw new ApiError('network');
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', cancel);
  }
}
