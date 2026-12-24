import type { Component } from 'vue'
import OpinionSearchTaskConfig from '@/views/scheduled-task/components/opinion-search-task-config.vue'
import OpinionAiAnalysisTaskConfig from '@/views/scheduled-task/components/opinion-ai-analysis-task-config.vue'

// 任务类型 key 对应的配置组件
export const taskConfigPanels: Record<string, Component> = {
  opinion_search: OpinionSearchTaskConfig,
  opinion_ai_analysis: OpinionAiAnalysisTaskConfig,
}

// 支持提示词预览的任务类型
export const taskConfigPreviewTypes = new Set(['opinion_search'])
