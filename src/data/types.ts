import type { Schemas } from './client';

export type Pagination = Schemas['Pagination'];

export type PageParams = Pick<Pagination, 'page' | 'pageSize'>;
