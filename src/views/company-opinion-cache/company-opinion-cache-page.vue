<template>
  <div class="company-opinion-cache-page">
    <el-tabs v-model="dataOwner" class="owner-tabs" @tab-change="_onOwnerTabChange">
      <el-tab-pane
        v-for="owner in ownerList"
        :key="owner.code"
        :label="owner.name"
        :name="owner.code"
      />
    </el-tabs>

    <el-tabs
      v-model="aiProvider"
      class="provider-tabs"
      @tab-change="_onProviderTabChange"
    >
      <el-tab-pane
        v-for="provider in providerList"
        :key="provider.ai_key"
        :label="provider.ai_name"
        :name="provider.ai_name"
      />
    </el-tabs>

    <el-form inline class="search-form" @submit.prevent>
      <el-form-item label="企业名称">
        <el-input
          v-model="searchForm.company_name"
          placeholder="请输入企业名称"
          clearable
          @keyup.enter="_search"
        />
      </el-form-item>
      <el-form-item label="统一信用代码">
        <el-input
          v-model="searchForm.company_credit_code"
          placeholder="请输入统一信用代码"
          clearable
          @keyup.enter="_search"
        />
      </el-form-item>
      <el-form-item label="搜索时间">
        <el-date-picker
          v-model="searchTimeRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openStats">查看统计信息</el-button>
      </el-form-item>
    </el-form>

    <div class="result-cards-wrap">
      <el-button
        v-if="pageQuery.page > 1"
        class="page-btn"
        type="primary"
        plain
        @click="_prevPage"
      >
        <span class="page-btn-text">
          <span>第</span>
          <span>{{ pageQuery.page - 1 }}</span>
          <span>页</span>
        </span>
      </el-button>

      <div class="result-cards">
        <div
          v-for="item in pageData?.items ?? []"
          :key="item.id"
          class="result-card"
          :class="{ active: item.id === selectedId }"
          @click="_select(item)"
        >
          <div class="company-header">
            <div class="company-name" :title="item.company_name">{{ item.company_name }}</div>
            <div class="card-actions">
              <el-button
                class="delete-btn"
                link
                type="primary"
                size="small"
                @click.stop="_openStatus(item)"
              >
                状态
              </el-button>
              <el-button
                class="delete-btn"
                link
                type="danger"
                size="small"
                @click.stop="_delete(item)"
              >
                删除
              </el-button>
            </div>
          </div>
          <div class="card-row">
            <span class="label">统一信用代码</span>
            <span class="value" :title="item.company_credit_code">
              {{ item.company_credit_code }}
            </span>
          </div>
          <div class="card-row">
            <span class="label">企业搜索时间</span>
            <span class="value">{{ item.search_time }}</span>
          </div>
          <div class="card-row">
            <span class="label">下次更新时间</span>
            <span class="value">{{ item.next_update_time }}</span>
          </div>
        </div>
        <div v-if="!loading && !(pageData?.items?.length)" class="empty-cards">暂无数据</div>
      </div>

      <el-button
        v-if="pageQuery.page < (pageData?.total_pages ?? 0)"
        class="page-btn"
        type="primary"
        plain
        @click="_nextPage"
      >
        <span class="page-btn-text">
          <span>第</span>
          <span>{{ pageQuery.page + 1 }}</span>
          <span>页</span>
        </span>
      </el-button>
    </div>

    <div class="result-panel">
      <OpinionResultPanel
        v-if="selectedId"
        :key="`${aiProvider}-${selectedId}`"
        :result-id="selectedId"
      />
      <div v-else class="panel-placeholder">请选择企业查看结果</div>
    </div>

    <el-drawer v-model="statsVisible" title="统计信息" size="360px">
      <div class="stats-list">
        <div class="stat-card">
          <span class="stat-label">当前搜索的企业总数量</span>
          <span class="stat-value">{{ pageData?.total ?? 0 }}</span>
        </div>
      </div>
    </el-drawer>

    <el-drawer v-model="statusVisible" title="状态信息" size="360px">
      <div class="stats-list">
        <div class="stat-card">
          <span class="stat-label">迁移状态</span>
          <el-tag
            :type="cacheStatusMap[statusInfo?.process_status ?? 0]?.type ?? 'info'"
            size="small"
          >
            {{
              cacheStatusMap[statusInfo?.process_status ?? 0]?.label ??
              statusInfo?.process_status ??
              '-'
            }}
          </el-tag>
        </div>
        <div class="status-block">
          <div class="stat-label">AI分析结果</div>
          <div class="status-content">{{ statusInfo?.analysis_result || '暂无' }}</div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  opinionCacheDeleteResult,
  opinionCachePaginated,
  opinionCacheStatus,
  type OpinionCacheStatus,
  type OpinionCard,
  type OpinionQueryParam,
} from '@/api/company-opinion.api'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import type { PageData, PageQuery } from '@/types/common.type'
import OpinionResultPanel from './components/opinion-result-panel.vue'

const PAGE_SIZE = 5

const dataOwnerStore = useDataOwnerStore()
const ownerList = computed(() => dataOwnerStore.ownerList ?? [])
const providerList = ref<AiProvider[]>([])

const dataOwner = ref('')
const aiProvider = ref('')

const pageData = ref<PageData<OpinionCard>>()
const pageQuery = ref<PageQuery>({ page: 1, size: PAGE_SIZE })
const selectedId = ref(0)
const loading = ref(false)
const searchForm = ref({ company_name: '', company_credit_code: '' })
const searchTimeRange = ref<[string, string] | null>(null)
// 统计信息抽屉显隐
const statsVisible = ref(false)
// 状态信息抽屉
const statusVisible = ref(false)
const statusInfo = ref<OpinionCacheStatus>()
const cacheStatusMap: Record<
  number,
  { label: string; type: 'info' | 'warning' | 'success' }
> = {
  0: { label: '未处理', type: 'info' },
  10: { label: '已处理未迁移', type: 'warning' },
  11: { label: '已处理已迁移', type: 'success' },
}

const _buildQuery = (): OpinionQueryParam => ({
  data_owner: dataOwner.value,
  ai_provider: aiProvider.value,
  company_name: searchForm.value.company_name.trim() || undefined,
  company_credit_code: searchForm.value.company_credit_code.trim() || undefined,
  search_time_start: searchTimeRange.value?.[0],
  search_time_end: searchTimeRange.value?.[1],
})

const _load = async () => {
  const owner = dataOwner.value
  const provider = aiProvider.value
  if (!owner || !provider) return
  loading.value = true
  try {
    const data = await opinionCachePaginated(_buildQuery(), pageQuery.value)
    if (dataOwner.value !== owner || aiProvider.value !== provider) return
    pageData.value = data
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await dataOwnerStore.loadOwnerList()
  providerList.value = await aiProviderList(true)
  dataOwner.value = ownerList.value[0]?.code ?? ''
  aiProvider.value = providerList.value[0]?.ai_name ?? ''
  await _load()
})

const _onOwnerTabChange = () => {
  pageQuery.value.page = 1
  selectedId.value = 0
  _load()
}

const _onProviderTabChange = () => {
  pageQuery.value.page = 1
  selectedId.value = 0
  _load()
}

const _search = () => {
  pageQuery.value.page = 1
  selectedId.value = 0
  _load()
}

const _reset = () => {
  searchForm.value = { company_name: '', company_credit_code: '' }
  searchTimeRange.value = null
  pageQuery.value.page = 1
  selectedId.value = 0
  _load()
}

const _prevPage = () => {
  if (pageQuery.value.page <= 1) return
  pageQuery.value.page -= 1
  selectedId.value = 0
  _load()
}

const _nextPage = () => {
  if (pageQuery.value.page >= (pageData.value?.total_pages ?? 0)) return
  pageQuery.value.page += 1
  selectedId.value = 0
  _load()
}

const _select = (item: OpinionCard) => {
  selectedId.value = item.id
}

const _openStats = () => {
  statsVisible.value = true
}

const _openStatus = async (item: OpinionCard) => {
  statusInfo.value = undefined
  statusVisible.value = true
  try {
    statusInfo.value = await opinionCacheStatus(item.id)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _delete = async (item: OpinionCard) => {
  try {
    await ElMessageBox.confirm(
      `确认删除「${item.company_name}」的搜索结果及全部详情吗？`,
      '删除确认',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
      },
    )
  } catch {
    return
  }
  try {
    await opinionCacheDeleteResult(item.id)
    ElMessage.success('删除成功')
    if (selectedId.value === item.id) selectedId.value = 0
    if ((pageData.value?.items.length ?? 0) <= 1 && pageQuery.value.page > 1) {
      pageQuery.value.page -= 1
    }
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<style scoped>
.company-opinion-cache-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.provider-tabs {
  margin-top: -20px;
}
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.stat-card {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 14px 16px;
  background: #f5f9ff;
  border: 1px solid #d9ecff;
  border-radius: 6px;
}
.stat-label {
  color: #606266;
  font-size: 13px;
}
.stat-value {
  color: #409eff;
  font-size: 20px;
  font-weight: 600;
}
.result-cards-wrap {
  display: flex;
  align-items: stretch;
  gap: 8px;
}
.page-btn {
  flex: none;
  height: auto;
  padding: 8px 10px;
}
.page-btn-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1.4;
}
.result-cards {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}
.result-card {
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
}
.result-card:hover {
  border-color: #b3d8ff;
}
.result-card.active {
  border-color: #409eff;
  box-shadow: 0 0 0 1px #409eff inset;
  background: #f4f9ff;
}
.company-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-bottom: 6px;
}
.company-name {
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
}
.status-block {
  padding: 14px 16px;
  background: #f5f9ff;
  border: 1px solid #d9ecff;
  border-radius: 6px;
}
.status-content {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 240px;
  overflow: auto;
}
.delete-btn {
  flex: none;
  padding: 0;
}
.card-row {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  line-height: 1.8;
}
.card-row .label {
  flex: none;
  color: #909399;
}
.card-row .value {
  min-width: 0;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.empty-cards {
  grid-column: 1 / -1;
  padding: 24px 0;
  text-align: center;
  color: #909399;
}
.result-panel {
  min-height: 120px;
}
.panel-placeholder {
  padding: 32px 0;
  text-align: center;
  color: #909399;
}
</style>
