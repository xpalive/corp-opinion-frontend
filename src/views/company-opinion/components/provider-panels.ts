import type { Component } from 'vue'
import QianfanResultPanel from './qianfan-result-panel.vue'
import DeepSeekResultPanel from './deepseek-result-panel.vue'

// 不同供应商对应不同的结果展示组件
export const providerPanels: Record<string, Component> = {
  百度千帆: QianfanResultPanel,
  深度求索: DeepSeekResultPanel,
}
