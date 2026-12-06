import type { Options } from 'ky';
import { api } from './api';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
type SuccessCode = 200 | 201 | 204;

type Operation<P extends keyof paths, M extends Method> = NonNullable<paths[P][M]>;

/** Paths that support the given HTTP method. */
export type PathsWithMethod<M extends Method> = {
  [P in keyof paths]: [NonNullable<paths[P][M]>] extends [never] ? never : P;
}[keyof paths];

type OpParams<O> = O extends { parameters: infer P } ? P : never;
type PathParams<O> = NonNullable<OpParams<O> extends { path?: infer T } ? T : never>;
type QueryParams<O> = NonNullable<OpParams<O> extends { query?: infer T } ? T : never>;
type JsonContent<B> = [B] extends [never]
  ? never
  : B extends { content: { 'application/json': infer J } }
    ? J
    : never;
type RequestBody<O> = O extends { requestBody?: infer B } ? JsonContent<NonNullable<B>> : never;

/** The backend coerces query strings with zod, so the spec types them as plain strings. Allow numbers too. */
type WidenQuery<T> = { [K in keyof T]: string extends T[K] ? T[K] | number : T[K] };

type PathOption<O> = [PathParams<O>] extends [never] ? { path?: never } : { path: PathParams<O> };
type QueryOption<O> = [QueryParams<O>] extends [never]
  ? { query?: never }
  : Record<never, never> extends Pick<OpParams<O>, 'query' & keyof OpParams<O>>
    ? { query?: WidenQuery<QueryParams<O>> }
    : { query: WidenQuery<QueryParams<O>> };
type JsonOption<O> = [RequestBody<O>] extends [never] ? { json?: never } : { json: RequestBody<O> };

export type RequestOptions<O> = PathOption<O> &
  QueryOption<O> &
  JsonOption<O> &
  Omit<Options, 'json' | 'searchParams' | 'method' | 'prefix'>;

/** The JSON body of a successful (2xx) response. */
export type ResponseBody<O> = O extends { responses: infer R }
  ? {
      [C in keyof R & SuccessCode]: R[C] extends { content: { 'application/json': infer J } }
        ? J
        : undefined;
    }[keyof R & SuccessCode]
  : never;

/** Makes the options argument optional when it has no required keys. */
type OptionsArg<O> =
  Record<never, never> extends RequestOptions<O>
    ? [options?: RequestOptions<O>]
    : [options: RequestOptions<O>];

/** Successful response body of an endpoint. */
export type ApiResponse<P extends keyof paths, M extends Method = 'get'> = ResponseBody<
  Operation<P, M>
>;
/** JSON request body of an endpoint. */
export type ApiBody<P extends keyof paths, M extends Method> = RequestBody<Operation<P, M>>;
/** Query parameters of an endpoint. */
export type ApiQuery<P extends keyof paths, M extends Method = 'get'> = WidenQuery<
  QueryParams<Operation<P, M>>
>;

function buildUrl(path: string, pathParams?: Record<string, unknown>) {
  const resolved = path.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = pathParams?.[key];
    if (value === undefined) throw new Error(`Missing path parameter "${key}" for ${path}`);
    return encodeURIComponent(String(value));
  });
  return `api/v2${resolved}`;
}

/** Drops unset values. Empty strings count as unset, as the API rejects e.g. an empty filter. */
function toSearchParams(query?: Record<string, unknown>) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  ) as Record<string, string | number | boolean>;
}

/** Parses an empty body (e.g. a 204) to undefined instead of throwing. */
const parseJson = (text: string): unknown => (text === '' ? undefined : JSON.parse(text));

function request(
  method: Method,
  path: string,
  options: {
    path?: Record<string, unknown>;
    query?: Record<string, unknown>;
    json?: unknown;
  } & Omit<Options, 'json' | 'searchParams' | 'method' | 'prefix'> = {},
) {
  const { path: pathParams, query, ...rest } = options;
  // ky's .json() sends `Accept: application/json` and applies the timeout to reading the body too,
  // not just to receiving the headers.
  return api(buildUrl(path, pathParams), {
    parseJson,
    ...rest,
    method,
    searchParams: toSearchParams(query),
  }).json();
}

function method<M extends Method>(m: M) {
  return <P extends PathsWithMethod<M>>(path: P, ...[options]: OptionsArg<Operation<P, M>>) =>
    request(m, path, options as Parameters<typeof request>[2]) as Promise<
      ResponseBody<Operation<P, M>>
    >;
}

/**
 * Typed wrapper around the ky `api` instance, using types generated from the backend OpenAPI spec.
 * Paths are relative to `/api/v2`, as in the spec. Regenerate types with `npm run gen:api`.
 */
export const client = {
  get: method('get'),
  post: method('post'),
  put: method('put'),
  patch: method('patch'),
  delete: method('delete'),
};
