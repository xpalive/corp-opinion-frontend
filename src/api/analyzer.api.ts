import { del, get, post, put } from '@/utils/request'

export interface AnalyzerOption {
  key: string
  name: string
  prompt: string
}

export interface DataOwnerAnalyzer {
  id: number
  data_owner: string
  data_owner_name: string
  analyzer_key: string
  analyzer_name: string
  analyzer_prompt: string
}

export interface DataOwnerAnalyzerParam {
  data_owner: string
  analyzer_key: string
}

export function analyzerOptions() {
  return get<AnalyzerOption[]>('/analyzer/options')
}

export function dataOwnerAnalyzerList(data_owner?: string) {
  return get<DataOwnerAnalyzer[]>('/analyzer/list', { data_owner })
}

export function addDataOwnerAnalyzer(body: DataOwnerAnalyzerParam) {
  return post<number>('/analyzer', body)
}

export function updateDataOwnerAnalyzer(id: number, body: DataOwnerAnalyzerParam) {
  return put<void>(`/analyzer/${id}`, body)
}

export function removeDataOwnerAnalyzer(id: number) {
  return del<void>(`/analyzer/${id}`)
}
