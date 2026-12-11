export interface PageData<T> {
  page: number
  size: number
  total: number
  total_pages: number
  items: T[]
}

export interface PageQuery {
  page: number
  size: number
}
