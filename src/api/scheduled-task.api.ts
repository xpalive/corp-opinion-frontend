import { del, get, post, put } from '@/utils/request'

export interface TaskTypeOption {
  key: string
  name: string
}

export interface ScheduledTask {
  id: number
  name: string
  task_type: string
  task_type_name: string
  cron_expression: string
  cron_description: string
  config: Record<string, any>
  enabled: boolean
}

export interface ScheduledTaskParam {
  name: string
  task_type: string
  cron_expression: string
  cron_description: string
  config: Record<string, any>
  enabled: boolean
}

export function scheduledTaskTypes() {
  return get<TaskTypeOption[]>('/scheduled_task/types')
}

export function scheduledTaskList(name?: string) {
  return get<ScheduledTask[]>('/scheduled_task/list', { name })
}

export function addScheduledTask(body: ScheduledTaskParam) {
  return post<number>('/scheduled_task', body)
}

export function updateScheduledTask(id: number, body: ScheduledTaskParam) {
  return put<void>(`/scheduled_task/${id}`, body)
}

export function removeScheduledTask(id: number) {
  return del<void>(`/scheduled_task/${id}`)
}
