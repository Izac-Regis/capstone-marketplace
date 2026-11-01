export interface Page<T> {
  content: T[];
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
}

export interface PageQuery {
  page?: number;
  size?: number;
  // Spring: "campo,asc"
  sort?: string;
}

export type IsoDateString = string;
