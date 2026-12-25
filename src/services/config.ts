/** The one place that knows where the API is and how to sign in to it. */
export const apiConfig = {
  baseUrl:
    import.meta.env.VITE_API_BASE_URL || 'https://hiring.harrisons.my/api/mock/sales-orders',
  authHeader: 'x-assessment-key',
  key: import.meta.env.VITE_ASSESSMENT_KEY ?? '',
  timeoutMs: 15_000,
};
