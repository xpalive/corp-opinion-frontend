import { del, get, post, put } from '@/utils/request'

export interface AiProvider {
  id: number
  name: string
  icon: string
  config_template: string
  config: string
  enabled: boolean
}

export interface AiProviderCreateParam {
  name: string
  icon: string
}

export interface AiProviderUpdateParam {
  name: string
  icon: string
}

export function aiProviderList() {
  return get<AiProvider[]>('/ai_provider/list')
}

export function addAiProvider(body: AiProviderCreateParam) {
  return post<number>('/ai_provider', body)
}

export function updateAiProvider(id: number, body: AiProviderUpdateParam) {
  return put<void>(`/ai_provider/${id}`, body)
}

export function updateAiProviderTemplate(id: number, configTemplate: string) {
  return put<void>(`/ai_provider/${id}/template`, { config_template: configTemplate })
}

export function updateAiProviderConfig(id: number, config: string) {
  return put<void>(`/ai_provider/${id}/config`, { config })
}

export function updateAiProviderEnabled(id: number, enabled: boolean) {
  return put<void>(`/ai_provider/${id}/enabled`, { enabled })
}

export function removeAiProvider(id: number) {
  return del<void>(`/ai_provider/${id}`)
}
