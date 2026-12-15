import type { RouteComponent } from 'vue-router'

export interface RouterRecord {
  id?: number | null
  path: string
  name: string
  nameZh: string
  filePath?: string
  icon: string
  children?: RouterRecord[]
}

export interface RouteRecordComponent {
  path: string
  name: string
  component: Promise<RouteComponent>
}
