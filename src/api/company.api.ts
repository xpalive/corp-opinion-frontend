import { del, downloadBlob, post, upload } from '@/utils/request'
import type { PageData, PageQuery } from '@/types/common.type'

export interface CompanyQueryParam {
  company_name?: string
  status?: string
  cache_at_start?: Date | null
  cache_at_end?: Date | null
  data_owner?: string
}

export interface Company {
  id: number
  company_name: string
  company_credit_code: string
  priority: number
  data_owner: string
}

export function companyPaginated(body: CompanyQueryParam, pageQuery: PageQuery) {
  return post<PageData<Company>>('/company/paginated', body, {
    params: pageQuery,
  })
}

export function companyUpload(formData: FormData) {
  return upload<number>('/company/upload', formData)
}

export function companyDownload(formData: FormData) {
  return downloadBlob('/company/download', formData)
}

export function removeById(row: Company) {
  return del(`/company/${row.id}`)
}
