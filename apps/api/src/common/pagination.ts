export type PageQuery = {
  page?: number;
  pageSize?: number;
};

export type Page<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
};

export function pageWindow(query: PageQuery): { page: number; pageSize: number; skip: number } {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 20));
  return { page, pageSize, skip: (page - 1) * pageSize };
}

export function pageResult<T>(data: T[], total: number, page: number, pageSize: number): Page<T> {
  return { data, page, pageSize, total };
}
