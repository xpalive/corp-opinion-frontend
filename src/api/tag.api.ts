import { del, downloadBlob, get, post, put, upload } from '@/utils/request'

export interface SubTag {
  id: number
  tag_id: number
  name: string
  data_category: string
  sort: number
}

export interface Tag {
  id: number
  name: string
  data_category: string
  sort: number
  children: SubTag[]
}

export interface TagParam {
  name: string
  data_category: string
}

export interface SubTagParam extends TagParam {
  tag_id: number
}

export interface TagMoveParam {
  kind: 'tag' | 'sub'
  id: number
  direction: 'up' | 'down'
}

export function tagTree(data_category?: string) {
  return get<Tag[]>('/tag/tree', { data_category })
}

export function tagCategories() {
  return get<string[]>('/tag/categories')
}

export function tagSubNames(data_category: string) {
  return get<string>('/tag/sub/names', { data_category })
}

export function addTag(body: TagParam) {
  return post<number>('/tag', body)
}

export function updateTag(id: number, body: TagParam) {
  return put<void>(`/tag/${id}`, body)
}

export function removeTag(id: number) {
  return del<void>(`/tag/${id}`)
}

export function addSubTag(body: SubTagParam) {
  return post<number>('/tag/sub', body)
}

export function updateSubTag(id: number, body: TagParam) {
  return put<void>(`/tag/sub/${id}`, body)
}

export function removeSubTag(id: number) {
  return del<void>(`/tag/sub/${id}`)
}

export function moveTag(body: TagMoveParam) {
  return post<void>('/tag/move', body)
}

export function tagUpload(formData: FormData) {
  return upload<number>('/tag/upload', formData)
}

export function tagTemplateDownload() {
  return downloadBlob('/tag/template')
}
