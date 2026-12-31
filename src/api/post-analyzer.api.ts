import { del, get, post, put } from '@/utils/request'

export interface PostAnalyzerOption {
  key: string
  name: string
  prompt: string
}

export interface DataOwnerPostAnalyzer {
  id: number
  data_owner: string
  data_owner_name: string
  analyzer_key: string
  analyzer_name: string
  analyzer_prompt: string
}

export interface DataOwnerPostAnalyzerParam {
  data_owner: string
  analyzer_key: string
}

export function postAnalyzerOptions() {
  return get<PostAnalyzerOption[]>('/post_analyzer/options')
}

export function dataOwnerPostAnalyzerList(data_owner?: string) {
  return get<DataOwnerPostAnalyzer[]>('/post_analyzer/list', { data_owner })
}

export function addDataOwnerPostAnalyzer(body: DataOwnerPostAnalyzerParam) {
  return post<number>('/post_analyzer', body)
}

export function updateDataOwnerPostAnalyzer(id: number, body: DataOwnerPostAnalyzerParam) {
  return put<void>(`/post_analyzer/${id}`, body)
}

export function removeDataOwnerPostAnalyzer(id: number) {
  return del<void>(`/post_analyzer/${id}`)
}
