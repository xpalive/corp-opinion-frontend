import { del, downloadBlob, get, post } from '@/utils/request'
import type { PageData, PageQuery } from '@/types/common.type'

export interface OpinionQueryParam {
  data_owner: string
  ai_provider: string
  company_name?: string
  company_credit_code?: string
  search_time_start?: string
  search_time_end?: string
}

export interface OpinionCard {
  id: number
  company_id: number
  company_name: string
  company_credit_code: string
  data_owner: string
  ai_provider: string
  search_time: string
  next_update_time: string
}

export interface OpinionReference {
  id: number
  content: string | null
  date: string | null
  icon: string | null
  image: string | null
  title: string | null
  type: string | null
  url: string
  video: string | null
  web_anchor: string | null
  website: string | null
  tag_count: number
  analysis_result?: string | null
  create_time?: string | null
  analysis_time?: string | null
  process_status?: number
}

export interface OpinionResultDetail extends OpinionCard {
  content: string
  finish_reason: string
  usage: Record<string, unknown>
  data_category: string | null
  prompt_id: number | null
  prompt: string | null
  references: OpinionReference[]
}

export function opinionCachePaginated(body: OpinionQueryParam, pageQuery: PageQuery) {
  return post<PageData<OpinionCard>>('/company_opinion_cache/paginated', body, {
    params: pageQuery,
  })
}

export function opinionCacheResultDetail(body: { result_id: number }) {
  return post<OpinionResultDetail>('/company_opinion_cache/detail', body)
}

export function opinionCacheDeleteResult(id: number) {
  return del<void>(`/company_opinion_cache/result/${id}`)
}

export interface OpinionCacheStatus {
  id: number
  process_status: number
  analysis_result: string | null
}

export function opinionCacheStatus(id: number) {
  return get<OpinionCacheStatus>(`/company_opinion_cache/status/${id}`)
}

export interface OpinionDetailItem {
  id: number
  result_id: number
  company_name: string
  company_credit_code: string
  data_owner: string
  ai_provider: string
  search_time: string
  next_update_time: string
  data_category: string | null
  prompt_id: number | null
  url: string
  title: string | null
  content: string | null
  tag_count: number
  analysis_result: string | null
  create_time: string | null
  analysis_time: string | null
  process_status: number
}

export interface OpinionDetailQueryParam extends OpinionQueryParam {
  company_name?: string
  company_credit_code?: string
  search_time_start?: string
  search_time_end?: string
  process_status?: number[]
  has_tag?: boolean
  analysis_time_start?: string
  analysis_time_end?: string
  analysis_time_sort?: 'asc' | 'desc'
}

export function opinionDetailPaginated(body: OpinionDetailQueryParam, pageQuery: PageQuery) {
  return post<PageData<OpinionDetailItem>>('/company_opinion/detail/paginated', body, {
    params: pageQuery,
  })
}

export interface OpinionDetailStats {
  tagged_company_count: number
  tag_count: number
}

export function opinionDetailStats(body: OpinionDetailQueryParam) {
  return post<OpinionDetailStats>('/company_opinion/detail/stats', body)
}

export function opinionDetailExport(body: OpinionDetailQueryParam) {
  return downloadBlob('/company_opinion/detail/export', body)
}

export interface OpinionDetailStatusParam {
  ids: number[]
  process_status: number
}

export function opinionDetailUpdateStatus(body: OpinionDetailStatusParam) {
  return post<void>('/company_opinion/detail/status', body)
}

export interface OpinionDetailDeleteParam {
  ids: number[]
}

export function opinionDetailBatchDelete(body: OpinionDetailDeleteParam) {
  return del<void>('/company_opinion/detail', body)
}

export interface OpinionAnalyzeResult {
  detail_id: number
  processed: boolean
  process_status: number | null
  analysis_result: string | null
}

export function opinionDetailAiAnalyze(detailId: number, model?: string) {
  // AI 分析包含网页读取和多轮工具调用，耗时较长，单独放宽超时时间到 5 分钟
  return post<OpinionAnalyzeResult>(
    `/company_opinion/detail/${detailId}/ai_analyze`,
    { model },
    { timeout: 5 * 60 * 1000 },
  )
}

export interface OpinionDetailTag {
  id: number
  detail_id: number
  data_category: string
  tag_id: number
  tag_name: string
  sub_tag_id: number
  sub_tag_name: string
}

export interface OpinionDetailTagParam {
  data_category: string
  tag_id: number
  sub_tag_id: number
}

export function opinionDetailTagList(detailId: number) {
  return get<OpinionDetailTag[]>(`/company_opinion/detail/${detailId}/tags`)
}

export function opinionDetailTagAdd(detailId: number, body: OpinionDetailTagParam) {
  return post<OpinionDetailTag>(`/company_opinion/detail/${detailId}/tag`, body)
}

export function opinionDetailTagRemove(id: number) {
  return del<void>(`/company_opinion/detail/tag/${id}`)
}

export interface OpinionSearchParam {
  company_id: number
  provider_id: number
  prompt_id?: number
  data_category?: string
  next_update_days?: number
  force?: boolean
}

export function opinionCacheSearch(body: OpinionSearchParam) {
  // 搜索耗时较长，单独放宽超时时间到 5 分钟
  return post<number>('/company_opinion_cache/search', body, { timeout: 5 * 60 * 1000 })
}
