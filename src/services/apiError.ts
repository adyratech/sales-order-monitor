export type ApiErrorKind =
  | 'config'
  | 'auth'
  | 'not-found'
  | 'rate-limit'
  | 'server'
  | 'network'
  | 'timeout'
  | 'invalid-response';

const MESSAGES: Record<ApiErrorKind, { title: string; message: string }> = {
  config: {
    title: 'API key is not set',
    message: 'Set VITE_ASSESSMENT_KEY for this build, then build and deploy again.',
  },
  auth: {
    title: 'The API did not accept the key',
    message: 'Check that VITE_ASSESSMENT_KEY matches the key in the assessment brief.',
  },
  'not-found': {
    title: 'The API address was not found',
    message: 'Check the API base URL setting.',
  },
  'rate-limit': {
    title: 'Too many requests',
    message: 'The API asked us to slow down. Wait a moment, then try again.',
  },
  server: {
    title: 'The API had a problem',
    message: 'The error is on the server side. Try again in a moment.',
  },
  network: {
    title: 'Cannot reach the API',
    message: 'Check your internet connection, then try again.',
  },
  timeout: {
    title: 'The API took too long to answer',
    message: 'The request was stopped after 15 seconds. Try again.',
  },
  'invalid-response': {
    title: 'The API sent data in an unexpected format',
    message: 'Nothing is shown, because the figures might be wrong. Try again.',
  },
};

/** Every failure in the service layer becomes one of these. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, status?: number) {
    super(MESSAGES[kind].message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }

  get title() {
    return MESSAGES[this.kind].title;
  }
}

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401 || status === 403) return 'auth';
  if (status === 404) return 'not-found';
  if (status === 429) return 'rate-limit';
  if (status >= 500) return 'server';
  return 'invalid-response';
}
