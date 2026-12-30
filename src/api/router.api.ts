// router-record.service.ts
import type { RouterRecord } from '@/types/router.type.ts'

class RouterRecordService {
  private cache: RouterRecord[] | null = null

  async list(): Promise<RouterRecord[]> {
    if (this.cache) return this.cache

    // 这里未来换成接口请求
    const list: RouterRecord[] = [
      {
        path: '/welcome',
        name: 'welcome',
        nameZh: '首页',
        filePath: 'welcome/welcome-page',
        icon: 'Setting',
      },
      {
        path: '/company-opinion-cache',
        name: 'companyOpinionCache',
        nameZh: '企业舆情缓存',
        filePath: 'company-opinion-cache/company-opinion-cache-page',
        icon: 'Collection',
      },
      {
        path: '/company-opinion-detail',
        name: 'companyOpinionDetail',
        nameZh: '企业舆情详情',
        filePath: 'company-opinion-detail/company-opinion-detail-page',
        icon: 'Document',
      },
      {
        path: '/company',
        name: 'company',
        nameZh: '企业名单',
        filePath: 'company/company-page',
        icon: 'List',
      },
      {
        path: '/scheduled-task',
        name: 'scheduledTask',
        nameZh: '定时任务管理',
        filePath: 'scheduled-task/scheduled-task-page',
        icon: 'AlarmClock',
      },
      {
        path: '/custom-search',
        name: 'customSearch',
        nameZh: '自定义搜索',
        filePath: 'custom-search/custom-search-page',
        icon: 'Search',
      },
      {
        path: '/prompt',
        name: 'prompt',
        nameZh: '提示词管理',
        filePath: 'prompt/prompt-page',
        icon: 'Burger',
      },
      {
        path: '/tag',
        name: 'tag',
        nameZh: '标签管理',
        filePath: 'tag/tag-page',
        icon: 'CollectionTag',
      },
      {
        path: '/system',
        name: 'system',
        nameZh: '系统设置',
        icon: 'Setting',
        children: [
          {
            path: '/data-owner',
            name: 'dataOwner',
            nameZh: '数据归属',
            filePath: 'data-owner/data-owner-page',
            icon: 'Files',
          },
          {
            path: '/cron-expression',
            name: 'cronExpression',
            nameZh: '定时策略管理',
            filePath: 'cron-expression/cron-expression-page',
            icon: 'Timer',
          },
          {
            path: '/ai-provider',
            name: 'aiProvider',
            nameZh: 'AI搜索供应商',
            filePath: 'ai-provider/ai-provider-page',
            icon: 'Van',
          },
          {
            path: '/analyzer',
            name: 'analyzer',
            nameZh: 'AI分析器配置',
            filePath: 'analyzer/analyzer-page',
            icon: 'Cpu',
          },
          {
            path: '/post-analyzer',
            name: 'postAnalyzer',
            nameZh: 'AI筛选器配置',
            filePath: 'post-analyzer/post-analyzer-page',
            icon: 'Filter',
          },
          {
            path: '/icon',
            name: 'icon',
            nameZh: '图标管理',
            filePath: 'icon/icon-page',
            icon: 'Shop',
          },
        ],
      },
    ]
    this.cache = list
    return list
  }

  clearCache() {
    this.cache = null
  }
}

export const routerRecordService = new RouterRecordService()
