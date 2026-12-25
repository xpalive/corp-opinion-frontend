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
  config: Record<string, unknown>
  enabled: boolean
  runtime_status: 'stopped' | 'waiting' | 'running'
  next_run_time: string | null
}

export interface FailedCompany {
  company_name: string
  reason: string
}

export interface TaskRuntime {
  task_id: number
  status: 'stopped' | 'waiting' | 'running'
  next_run_time: string | null
  total: number
  current_index: number
  current_company: string
  model_name: string
  prompt: string
  current_start_time: string | null
  round_start_time: string | null
  round_end_time: string | null
  success_count: number
  fail_count: number
  failed_companies: FailedCompany[]
  skipped_at: string | null
  error: string | null
}

export interface ScheduledTaskParam {
  name: string
  task_type: string
  cron_expression: string
  cron_description: string
  config: Record<string, unknown>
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

export function startScheduledTask(id: number) {
  return post<void>(`/scheduled_task/${id}/start`)
}

export function stopScheduledTask(id: number) {
  return post<void>(`/scheduled_task/${id}/stop`)
}

export function runScheduledTaskNow(id: number) {
  return post<void>(`/scheduled_task/${id}/run`)
}

export function interruptScheduledTask(id: number) {
  return post<void>(`/scheduled_task/${id}/interrupt`)
}

export function scheduledTaskRuntime(id: number) {
  return get<TaskRuntime>(`/scheduled_task/${id}/runtime`)
}
