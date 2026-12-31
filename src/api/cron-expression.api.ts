import { del, get, post, put } from '@/utils/request'

export interface CronExpression {
  id: number
  expression: string
  description: string
  sort: number
}

export interface CronExpressionParam {
  expression: string
  description: string
  sort?: number | null
}

export interface CronExpressionMoveParam {
  id: number
  direction: 'up' | 'down'
}

export function cronExpressionList(description?: string) {
  return get<CronExpression[]>('/cron_expression/list', { description })
}

export function addCronExpression(body: CronExpressionParam) {
  return post<number>('/cron_expression', body)
}

export function updateCronExpression(id: number, body: CronExpressionParam) {
  return put<void>(`/cron_expression/${id}`, body)
}

export function removeCronExpression(id: number) {
  return del<void>(`/cron_expression/${id}`)
}

export function moveCronExpression(body: CronExpressionMoveParam) {
  return post<void>('/cron_expression/move', body)
}
