import type { Component } from 'vue'
import QianfanResultPanel from '@/views/company-opinion/components/qianfan-result-panel.vue'
import DeepSeekResultPanel from '@/views/company-opinion/components/deepseek-result-panel.vue'
import { TableV2 } from 'element-plus'

// 不同供应商对应不同的结果展示组件
export const providerPanels: Record<string, Component> = {
  百度千帆: QianfanResultPanel,
  深度求索: DeepSeekResultPanel,
  '深度求索-V2': DeepSeekResultPanel,
}
