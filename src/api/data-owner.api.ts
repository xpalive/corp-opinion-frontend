import { del, get, post, put } from '@/utils/request'

export interface DataOwner {
  id: number
  code: string
  name: string
  sort: number
}

export interface DataOwnerParam {
  code: string
  name: string
  sort: number
}

export function dataOwnerList(name?: string) {
  return get<DataOwner[]>('/data_owner/list', { name })
}

export function addDataOwner(body: DataOwnerParam) {
  return post<number>('/data_owner', body)
}

export function updateDataOwner(id: number, body: DataOwnerParam) {
  return put<void>(`/data_owner/${id}`, body)
}

export function removeDataOwner(id: number) {
  return del<void>(`/data_owner/${id}`)
}
