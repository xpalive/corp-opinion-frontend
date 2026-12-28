import { del, downloadBlob, post, put, upload } from '@/utils/request'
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
  import_time: string
  update_time: string
}

export interface CompanyParam {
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

export function companyUpload(formData: FormData, onProgress?: (percent: number) => void) {
  return upload<number>('/company/upload', formData, {
    onUploadProgress: (e) => {
      if (e.total) {
        onProgress?.(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
}

export function companyDownload(formData: FormData) {
  return downloadBlob('/company/download', formData)
}

export function removeById(row: Company) {
  return del(`/company/${row.id}`)
}

export function addCompany(body: CompanyParam) {
  return post<number>('/company', body)
}

export function updateCompany(id: number, body: CompanyParam) {
  return put<void>(`/company/${id}`, body)
}

export function batchDeleteCompany(ids: number[]) {
  return post<number>('/company/batch_delete', { ids })
}

export interface CompanyNameUpdateResult {
  updated: boolean
  company_name: string
  message: string
}

export function companyUpdateName(id: number) {
  return post<CompanyNameUpdateResult>(`/company/${id}/update_name`)
}
