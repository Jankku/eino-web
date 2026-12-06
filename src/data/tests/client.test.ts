import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { api } from '../api';
import { client, type Schemas } from '../client';

vi.mock('../api', () => ({ api: vi.fn() }));

/** Mimics ky's response promise, whose `.json()` reads the body through the `parseJson` option. */
const mockResponse = (body: unknown, status = 200) =>
  vi.mocked(api).mockImplementation((_url, options) => {
    const response = new Response(status === 204 ? null : JSON.stringify(body), { status });
    return Object.assign(Promise.resolve(response), {
      json: async () => options!.parseJson!(await response.text(), {} as never),
    }) as never;
  });

describe('client', () => {
  beforeEach(() => vi.clearAllMocks());

  it('prefixes the path and drops unset query values', async () => {
    mockResponse({ results: [] });
    await client.get('/list/books/all', {
      query: { page: 2, pageSize: 25, filter: '', sort: undefined },
    });
    expect(api).toHaveBeenCalledWith('api/v2/list/books/all', {
      parseJson: expect.any(Function),
      method: 'get',
      searchParams: { page: 2, pageSize: 25 },
    });
  });

  it('substitutes and encodes path parameters and sends the json body', async () => {
    mockResponse({ results: [] });
    const json = { visible: true } as never;
    await client.put('/admin/bulletins/{bulletinId}', { path: { bulletinId: 'a/b' }, json });
    expect(api).toHaveBeenCalledWith('api/v2/admin/bulletins/a%2Fb', {
      parseJson: expect.any(Function),
      method: 'put',
      json,
      searchParams: undefined,
    });
  });

  it('returns the parsed json body', async () => {
    mockResponse({ results: [{ name: 'ok', message: 'done' }] });
    await expect(client.post('/auth/logout/all')).resolves.toEqual({
      results: [{ name: 'ok', message: 'done' }],
    });
  });

  it('returns undefined for 204 responses', async () => {
    mockResponse(null, 204);
    await expect(client.post('/csp-report', { json: {} as never })).resolves.toBeUndefined();
  });

  it('infers request and response types from the spec', () => {
    expectTypeOf(typeChecks).toBeFunction();
  });
});

// Type-level assertions only. Checked by tsc, never called.
function typeChecks() {
  expectTypeOf(client.get('/admin/overview')).resolves.toEqualTypeOf<Schemas['AdminOverview']>();
  expectTypeOf(client.get('/admin/audits')).resolves.toEqualTypeOf<Schemas['AuditLogPage']>();
  // @ts-expect-error path params are required
  void client.get('/list/books/book/{bookId}');
  // @ts-expect-error get is not defined for this path
  void client.get('/list/books/add');
  // @ts-expect-error request body is required
  void client.post('/list/books/add', {});
}
