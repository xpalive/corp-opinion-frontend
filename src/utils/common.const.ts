export const PAGE_SIZES = [2, 10, 20, 50, 100] as const
export const LAYOUT = 'total, sizes, prev, pager, next, jumper'

export const DATA_OWNER_MAP: Record<string, string> = {
  zzycnjc: '制造业产能监控',
  fxjr: '风险金融平台',
}

export const DATA_OWNER_MAP_OPTIONS = Object.entries(DATA_OWNER_MAP).map(([value, label]) => ({
  label,
  value,
}))
