export const getDictLabel = (val: string | undefined, map: Record<string, string>) => {
  if (!val) return ''
  return map[val] ?? val
}
