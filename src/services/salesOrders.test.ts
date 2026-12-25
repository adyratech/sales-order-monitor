import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_QUERY } from '../utils/orderQuery';
import { apiConfig } from './config';
import { getFacets, listOrders, toQueryString } from './salesOrders';

// These tests replace fetch, so they never call the API. The body copies the
// shape of a real answer. It is used in tests only and never in the app.
const listBody = () => ({
  summary: {
    total_orders: 3,
    filtered_orders: 1,
    open_orders: 1,
    invoiced_orders: 1,
    delivered_orders: 1,
    cancelled_orders: 0,
    total_order_value: 30.5,
  },
  page: 1,
  pageSize: 25,
  total: 1,
  totalPages: 1,
  data: [
    {
      SalesId: 'TEST-1',
      SalesName: 'Test customer',
      CustAccount: 'T1',
      InventSiteId: 'T10',
      SalesStatus: 'Open order',
      CreatedDateTime1: '2026-01-01T00:00:00.000Z',
      HAR_TotalSOAmount: 10,
    },
  ],
});

const fetchMock = vi.fn<typeof fetch>();
const reply = (body: unknown, status = 200) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

beforeEach(() => {
  apiConfig.key = 'test-key';
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('toQueryString', () => {
  it('sends q, site and status together with page and sort', () => {
    const params = new URLSearchParams(
      toQueryString({ ...DEFAULT_QUERY, q: 'Siti', site: 'B20', status: 'Open order', page: 2 }),
    );
    expect(Object.fromEntries(params)).toEqual({
      page: '2',
      pageSize: '25',
      sort: 'CreatedDateTime1',
      order: 'desc',
      q: 'Siti',
      site: 'B20',
      status: 'Open order',
    });
  });

  it('leaves out empty filters', () => {
    expect(toQueryString(DEFAULT_QUERY)).not.toMatch(/q=|site=|status=/);
  });
});

describe('listOrders', () => {
  it('sends a GET request with the key header', async () => {
    fetchMock.mockResolvedValue(reply(listBody()));
    const result = await listOrders(DEFAULT_QUERY);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain(`${apiConfig.baseUrl}?page=1`);
    expect(init?.method).toBe('GET');
    expect(init?.headers).toMatchObject({ 'x-assessment-key': 'test-key' });
    expect(result.data[0].SalesId).toBe('TEST-1');
  });

  it('makes no request when the key is missing', async () => {
    apiConfig.key = '';
    await expect(listOrders(DEFAULT_QUERY)).rejects.toMatchObject({ kind: 'config' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, 'auth'],
    [404, 'not-found'],
    [429, 'rate-limit'],
    [503, 'server'],
  ])('turns HTTP %i into a "%s" error', async (status, kind) => {
    fetchMock.mockResolvedValue(reply({ error: 'x' }, status));
    await expect(listOrders(DEFAULT_QUERY)).rejects.toMatchObject({ kind, status });
  });

  it('reports a network failure', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(listOrders(DEFAULT_QUERY)).rejects.toMatchObject({ kind: 'network' });
  });

  it('stops a request that takes too long', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')));
        }),
    );
    const check = expect(listOrders(DEFAULT_QUERY)).rejects.toMatchObject({ kind: 'timeout' });
    await vi.advanceTimersByTimeAsync(apiConfig.timeoutMs);
    await check;
  });

  it.each([
    ['text that is not JSON', '<html>'],
    ['a missing summary', { ...listBody(), summary: undefined }],
    ['an amount sent as text', { ...listBody(), data: [{ ...listBody().data[0], HAR_TotalSOAmount: '10' }] }],
  ])('rejects %s', async (_name, body) => {
    fetchMock.mockResolvedValue(reply(body));
    await expect(listOrders(DEFAULT_QUERY)).rejects.toMatchObject({ kind: 'invalid-response' });
  });
});

describe('getFacets', () => {
  it('tries again after a failure, then loads only once', async () => {
    const facets = { statuses: [{ value: 'Open order', count: 1 }], sites: [] };
    fetchMock.mockResolvedValueOnce(reply({}, 500));
    fetchMock.mockResolvedValueOnce(reply({ facets }));
    await expect(getFacets()).rejects.toMatchObject({ kind: 'server' });
    await expect(getFacets()).resolves.toEqual(facets);
    await getFacets();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
