import { del, get, post, put } from '@/utils/request'
import type { PageData, PageQuery } from '@/types/common.type'

export interface Prompt {
  id: number
  name: string
  content: string
  prompt_type: string
  data_owner: string | null
}

export interface PromptParam {
  name: string
  content: string
  prompt_type: string
  data_owner: string | null
}

export function promptList(data_owner: string) {
  return get<Prompt[]>('/prompt/list', { data_owner })
}

export function promptPaginated(pageQuery: PageQuery) {
  return post<PageData<Prompt>>('/prompt/paginated', undefined, {
    params: pageQuery,
  })
}

export function addPrompt(body: PromptParam) {
  return post<number>('/prompt', body)
}

export function updatePrompt(id: number, body: PromptParam) {
  return put<void>(`/prompt/${id}`, body)
}

export function removePrompt(id: number) {
  return del<void>(`/prompt/${id}`)
}
