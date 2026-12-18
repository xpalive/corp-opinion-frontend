import { get, put } from '@/utils/request'

export interface AiProvider {
  id: number
  ai_key: string
  ai_name: string
  icon: string
  config_template: string
  config: string
  enabled: boolean
  sort: number
}

export function aiProviderList(enabledOnly = false) {
  return get<AiProvider[]>('/ai_provider/list', { enabled_only: enabledOnly })
}

export function updateAiProviderConfig(id: number, config: string) {
  return put<void>(`/ai_provider/${id}/config`, { config })
}

export function updateAiProviderEnabled(id: number, enabled: boolean) {
  return put<void>(`/ai_provider/${id}/enabled`, { enabled })
}

export function updateAiProviderIcon(id: number, icon: string) {
  return put<void>(`/ai_provider/${id}/icon`, { icon })
}

export function updateAiProviderSort(id: number, sort: number) {
  return put<void>(`/ai_provider/${id}/sort`, { sort })
}
