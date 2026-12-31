<template>
  <div class="company-opinion-detail-page">
    <el-tabs v-model="dataOwner" class="owner-tabs" @tab-change="_onTabChange">
      <el-tab-pane
        v-for="owner in ownerList"
        :key="owner.code"
        :label="owner.name"
        :name="owner.code"
      />
    </el-tabs>

    <el-tabs v-model="aiProvider" class="provider-tabs" @tab-change="_onTabChange">
      <el-tab-pane
        v-for="provider in providerList"
        :key="provider.ai_key"
        :label="provider.ai_name"
        :name="provider.ai_name"
      />
    </el-tabs>

    <div class="toolbar">
      <el-form inline class="search-form" @submit.prevent>
        <el-form-item label="企业名称">
          <el-input
            v-model="queryBody.company_name"
            placeholder="请输入企业名称"
            clearable
            @keyup.enter="_search"
          />
        </el-form-item>
        <el-form-item label="统一信用代码">
          <el-input
            v-model="queryBody.company_credit_code"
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
        <el-form-item label="处理状态">
          <el-select
            v-model="queryBody.process_status"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            placeholder="请选择处理状态"
            style="width: 180px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标签数">
          <el-select
            v-model="queryBody.has_tag"
            clearable
            placeholder="请选择"
            style="width: 100px"
          >
            <el-option label="有" :value="true" />
            <el-option label="无" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="AI分析时间">
          <el-date-picker
            v-model="analysisTimeRange"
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

      <div class="toolbar-actions">
        <el-dropdown
          split-button
          type="success"
          :disabled="!selectedRows.length"
          @click="_batchConfirm"
          @command="_onBatchStatusCommand"
        >
          批量确认
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="item in otherStatusOptions"
                :key="item.value"
                :command="item.value"
              >
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="danger" :disabled="!selectedRows.length" @click="_batchDelete">
          批量删除
        </el-button>
        <el-button type="primary" :loading="exporting" @click="_export">导出</el-button>
        <el-popover placement="bottom-end" :width="200" trigger="click">
          <template #reference>
            <el-button class="column-btn">列设置</el-button>
          </template>
          <el-checkbox-group v-model="visibleColumns" class="column-options">
            <el-checkbox v-for="col in columnOptions" :key="col.key" :value="col.key">
              {{ col.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-popover>
      </div>
    </div>

    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="pageData?.items ?? []"
      style="width: 100%"
      @selection-change="_onSelectionChange"
      @sort-change="_onSortChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column v-if="visibleColumns.includes('id')" prop="id" label="详情ID" width="80" />
      <el-table-column
        v-if="visibleColumns.includes('result_id')"
        prop="result_id"
        label="结果ID"
        width="80"
      />
      <el-table-column
        v-if="visibleColumns.includes('company_name')"
        prop="company_name"
        label="企业名称"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="visibleColumns.includes('company_credit_code')"
        prop="company_credit_code"
        label="统一信用代码"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column v-if="visibleColumns.includes('data_owner')" label="数据归属" width="120">
        <template #default="{ row }">
          {{ getDictLabel(row.data_owner, ownerMap) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('ai_provider')"
        prop="ai_provider"
        label="AI搜索供应商"
        width="120"
      />
      <el-table-column
        v-if="visibleColumns.includes('search_time')"
        prop="search_time"
        label="搜索时间"
        width="110"
      />
      <el-table-column
        v-if="visibleColumns.includes('next_update_time')"
        prop="next_update_time"
        label="下次更新时间"
        width="120"
      />
      <el-table-column
        v-if="visibleColumns.includes('data_category')"
        prop="data_category"
        label="关键词分类"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="visibleColumns.includes('prompt_id')"
        prop="prompt_id"
        label="提示词ID"
        width="90"
      />
      <el-table-column
        v-if="visibleColumns.includes('title')"
        label="标题"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <a
            v-if="row.url"
            :href="row.url"
            target="_blank"
            rel="noopener noreferrer"
            class="title-link"
          >
            {{ row.title || row.url }}
          </a>
          <span v-else>{{ row.title }}</span>
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('url')"
        prop="url"
        label="链接"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="visibleColumns.includes('content')"
        prop="content"
        label="内容"
        min-width="200"
      >
        <template #default="{ row }">
          <LongTextPopover v-if="row.content" :content="row.content">
            <span class="analysis-text">{{ row.content }}</span>
          </LongTextPopover>
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('tag_count')"
        prop="tag_count"
        label="标签数"
        width="90"
        class-name="tag-count-column"
      >
        <template #default="{ row }">
          <OpinionDetailTagPopover
            mode="count"
            :detail-id="row.id"
            :data-category="row.data_category"
            :count="row.tag_count"
            @changed="_onTagCountChange(row, $event)"
            @status-changed="_onTagStatusChange(row, $event)"
          />
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('analysis_result')"
        prop="analysis_result"
        label="分析结果"
        min-width="200"
      >
        <template #default="{ row }">
          <LongTextPopover v-if="row.analysis_result" :content="row.analysis_result">
            <span class="analysis-text">{{ row.analysis_result }}</span>
          </LongTextPopover>
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('create_time')"
        prop="create_time"
        label="发现时间"
        width="170"
      />
      <el-table-column
        v-if="visibleColumns.includes('analysis_time')"
        prop="analysis_time"
        label="AI分析时间"
        width="180"
        sortable="custom"
        :sort-orders="['descending', 'ascending', null]"
      />
      <el-table-column
        v-if="visibleColumns.includes('process_status')"
        label="处理状态"
        width="130"
      >
        <template #default="{ row }">
          <el-tag :type="processStatusMap[row.process_status]?.type ?? 'info'" size="small">
            {{ processStatusMap[row.process_status]?.label ?? row.process_status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="300">
        <template #default="{ row }">
          <div class="row-actions">
            <OpinionDetailTagPopover
              :detail-id="row.id"
              :data-category="row.data_category"
              @changed="_onTagCountChange(row, $event)"
              @status-changed="_onTagStatusChange(row, $event)"
            />
            <span
              class="action-link"
              :class="{ 'action-link-unconfigured': !hasAnalyzerConfig }"
              @click="_aiAnalyze(row)"
            >
              {{ aiAnalyzingIds.includes(row.id) ? '分析中...' : 'AI分析' }}
            </span>
            <span class="action-link" @click="_confirm(row)">确认</span>
            <el-dropdown trigger="click" @command="_onSingleStatusCommand(row, $event)">
              <span class="action-link action-arrow">
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in otherStatusOptions"
                    :key="item.value"
                    :command="item.value"
                  >
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="statsVisible" title="统计信息" size="360px">
      <div class="stats-list">
        <div class="stat-card">
          <span class="stat-label">有标签企业数</span>
          <span class="stat-value">{{ stats?.tagged_company_count ?? 0 }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">标签总数</span>
          <span class="stat-value">{{ stats?.tag_count ?? 0 }}</span>
        </div>
      </div>
    </el-drawer>

    <el-pagination
      v-model:current-page="pageQuery.page"
      v-model:page-size="pageQuery.size"
      :page-sizes="PAGE_SIZES"
      :background="true"
      :layout="LAYOUT"
      :total="Number(pageData?.total ?? 0)"
      @size-change="_onSizeChange"
      @current-change="_onCurrentChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  opinionDetailAiAnalyze,
  opinionDetailBatchDelete,
  opinionDetailExport,
  opinionDetailPaginated,
  opinionDetailStats,
  opinionDetailUpdateStatus,
  type OpinionDetailItem,
  type OpinionDetailQueryParam,
  type OpinionDetailStats,
} from '@/api/company-opinion.api'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import { dataOwnerAnalyzerList } from '@/api/analyzer.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import type { PageData, PageQuery } from '@/types/common.type'
import { LAYOUT, PAGE_SIZES } from '@/utils/common.const'
import { getDictLabel } from '@/utils/utils'
import LongTextPopover from '@/views/common/components/LongTextPopover.vue'
import OpinionDetailTagPopover from './components/opinion-detail-tag-popover.vue'

const processStatusMap: Record<
  number,
  { label: string; type: 'info' | 'warning' | 'success' | 'primary' }
> = {
  0: { label: '未处理', type: 'info' },
  1: { label: 'AI处理', type: 'warning' },
  2: { label: '人员处理', type: 'success' },
  3: { label: '已导出', type: 'primary' },
}
const statusOptions = Object.entries(processStatusMap).map(([value, item]) => ({
  value: Number(value),
  label: item.label,
}))
const otherStatusOptions = statusOptions.filter((item) => item.value !== 2)

const COLUMN_OPTIONS = [
  { key: 'id', label: '详情ID' },
  { key: 'result_id', label: '结果ID' },
  { key: 'company_name', label: '企业名称' },
  { key: 'company_credit_code', label: '统一信用代码' },
  { key: 'data_owner', label: '数据归属' },
  { key: 'ai_provider', label: 'AI搜索供应商' },
  { key: 'search_time', label: '搜索时间' },
  { key: 'next_update_time', label: '下次更新时间' },
  { key: 'data_category', label: '关键词分类' },
  { key: 'prompt_id', label: '提示词ID' },
  { key: 'title', label: '标题' },
  { key: 'url', label: '链接' },
  { key: 'content', label: '内容' },
  { key: 'tag_count', label: '标签数' },
  { key: 'analysis_result', label: '分析结果' },
  { key: 'create_time', label: '发现时间' },
  { key: 'analysis_time', label: 'AI分析时间' },
  { key: 'process_status', label: '处理状态' },
]
const COLUMN_STORAGE_KEY = 'company-opinion-detail-columns'
const ALL_COLUMN_KEYS = COLUMN_OPTIONS.map((col) => col.key)

const columnOptions = COLUMN_OPTIONS
const savedColumns = (() => {
  try {
    const value = JSON.parse(localStorage.getItem(COLUMN_STORAGE_KEY) ?? 'null')
    return Array.isArray(value)
      ? value
          .map((key) => (key === 'keyword' ? 'data_category' : key))
          .filter((key) => ALL_COLUMN_KEYS.includes(key as string))
      : null
  } catch {
    return null
  }
})()
const DEFAULT_COLUMN_KEYS = [
  'company_name',
  'company_credit_code',
  'search_time',
  'title',
  'tag_count',
  'analysis_result',
  'process_status',
]
const visibleColumns = ref<string[]>(savedColumns ?? DEFAULT_COLUMN_KEYS)
watch(visibleColumns, (value) => {
  localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(value))
})

const dataOwnerStore = useDataOwnerStore()
const ownerList = computed(() => dataOwnerStore.ownerList ?? [])
const ownerMap = computed(() => dataOwnerStore.ownerMap)
const providerList = ref<AiProvider[]>([])

const dataOwner = ref('')
const aiProvider = ref('')
// 已配置 AI 分析器的数据归属集合
const configuredAnalyzerOwners = ref<Set<string>>(new Set())
const hasAnalyzerConfig = computed(() => configuredAnalyzerOwners.value.has(dataOwner.value))
const queryBody = ref<Omit<OpinionDetailQueryParam, 'data_owner' | 'ai_provider'>>({
  company_name: '',
  company_credit_code: '',
  process_status: [],
  has_tag: undefined,
})
const searchTimeRange = ref<[string, string] | null>(null)
const analysisTimeRange = ref<[string, string] | null>(null)
const analysisTimeSort = ref<'asc' | 'desc'>()
const tableRef = ref()
let ignoreSortChange = false
const pageData = ref<PageData<OpinionDetailItem>>()
const appliedQuery = ref<OpinionDetailQueryParam>()
const stats = ref<OpinionDetailStats>()
const statsVisible = ref(false)
const pageQuery = ref<PageQuery>({ page: 1, size: 10 })
const loading = ref(false)
const exporting = ref(false)
const aiAnalyzingIds = ref<number[]>([])
const selectedRows = ref<OpinionDetailItem[]>([])

const _aiAnalyze = async (row: OpinionDetailItem) => {
  if (!hasAnalyzerConfig.value) {
    ElMessage.warning('未配置对应数据集的AI分析器')
    return
  }
  if (aiAnalyzingIds.value.includes(row.id)) return
  if (aiAnalyzingIds.value.length >= 5) {
    ElMessage.warning('最多同时进行 5 个 AI 分析，请稍候')
    return
  }
  aiAnalyzingIds.value = [...aiAnalyzingIds.value, row.id]
  try {
    const result = await opinionDetailAiAnalyze(row.id)
    if (result.processed) {
      ElMessage.success('AI分析完成')
      await _load()
    } else {
      ElMessage.info('当前详情已处理，已跳过 AI 分析')
    }
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    aiAnalyzingIds.value = aiAnalyzingIds.value.filter((id) => id !== row.id)
  }
}

const _onSelectionChange = (rows: OpinionDetailItem[]) => {
  selectedRows.value = rows
}

const _onSortChange = ({
  prop,
  order,
}: {
  prop: string
  order: 'ascending' | 'descending' | null
}) => {
  if (ignoreSortChange || prop !== 'analysis_time') return
  analysisTimeSort.value =
    order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : undefined
  pageQuery.value.page = 1
  _load()
}

const _updateStatus = async (ids: number[], status: number) => {
  if (!ids.length) return
  try {
    await opinionDetailUpdateStatus({ ids, process_status: status })
    ElMessage.success('状态修改成功')
    selectedRows.value = []
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _confirm = (row: OpinionDetailItem) => {
  _updateStatus([row.id], 2)
}

const _batchConfirm = () => {
  _updateStatus(
    selectedRows.value.map((row) => row.id),
    2,
  )
}

const _batchDelete = async () => {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条舆情详情吗？`,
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
    await opinionDetailBatchDelete({
      ids: selectedRows.value.map((row) => row.id),
    })
    ElMessage.success('删除成功')
    if (
      (pageData.value?.items.length ?? 0) <= selectedRows.value.length &&
      pageQuery.value.page > 1
    ) {
      pageQuery.value.page -= 1
    }
    selectedRows.value = []
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _onSingleStatusCommand = (row: OpinionDetailItem, command: number | string) => {
  _updateStatus([row.id], Number(command))
}

const _onBatchStatusCommand = (command: number | string) => {
  _updateStatus(
    selectedRows.value.map((row) => row.id),
    Number(command),
  )
}

const _buildQuery = (): OpinionDetailQueryParam => ({
  data_owner: dataOwner.value,
  ai_provider: aiProvider.value,
  company_name: queryBody.value.company_name?.trim() || undefined,
  company_credit_code: queryBody.value.company_credit_code?.trim() || undefined,
  search_time_start: searchTimeRange.value?.[0],
  search_time_end: searchTimeRange.value?.[1],
  process_status: queryBody.value.process_status?.length
    ? queryBody.value.process_status
    : undefined,
  has_tag: typeof queryBody.value.has_tag === 'boolean' ? queryBody.value.has_tag : undefined,
  analysis_time_start: analysisTimeRange.value?.[0],
  analysis_time_end: analysisTimeRange.value?.[1],
  analysis_time_sort: analysisTimeSort.value,
})

const _loadStats = async () => {
  if (!dataOwner.value || !aiProvider.value) return
  stats.value = await opinionDetailStats(_buildQuery())
}

const _openStats = async () => {
  statsVisible.value = true
  try {
    await _loadStats()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _load = async () => {
  if (!dataOwner.value || !aiProvider.value) return
  const query = _buildQuery()
  // 记录本次已生效的搜索条件，导出时使用同一条件
  appliedQuery.value = query
  loading.value = true
  try {
    pageData.value = await opinionDetailPaginated(query, pageQuery.value)
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    loading.value = false
  }
}

const _export = async () => {
  if (!dataOwner.value || !aiProvider.value || !appliedQuery.value) return
  exporting.value = true
  try {
    await opinionDetailExport(appliedQuery.value)
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    exporting.value = false
  }
}

onMounted(async () => {
  await dataOwnerStore.loadOwnerList()
  providerList.value = await aiProviderList(true)
  const analyzerList = await dataOwnerAnalyzerList()
  configuredAnalyzerOwners.value = new Set(analyzerList.map((item) => item.data_owner))
  dataOwner.value = ownerList.value[0]?.code ?? ''
  aiProvider.value = providerList.value[0]?.ai_name ?? ''
})

const _onTabChange = () => {
  pageQuery.value.page = 1
  pageData.value = undefined
  appliedQuery.value = undefined
  selectedRows.value = []
}

const _onSizeChange = () => {
  pageQuery.value.page = 1
  _load()
}

const _onCurrentChange = () => {
  _load()
}

const _search = () => {
  pageQuery.value.page = 1
  _load()
}

const _reset = () => {
  queryBody.value = {
    company_name: '',
    company_credit_code: '',
    process_status: [],
    has_tag: undefined,
  }
  searchTimeRange.value = null
  analysisTimeRange.value = null
  analysisTimeSort.value = undefined
  ignoreSortChange = true
  tableRef.value?.clearSort()
  ignoreSortChange = false
  pageQuery.value.page = 1
  pageData.value = undefined
  appliedQuery.value = undefined
  selectedRows.value = []
}

const _onTagCountChange = (row: OpinionDetailItem, count: number) => {
  row.tag_count = count
}

const _onTagStatusChange = (row: OpinionDetailItem, status: number) => {
  row.process_status = status
}
</script>

<style scoped>
.company-opinion-detail-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.provider-tabs {
  margin-top: -20px;
}
.toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.search-form {
  flex: 1;
  min-width: 0;
}
.column-btn {
  flex: none;
}
.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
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
.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.action-link {
  color: #409eff;
  font-size: 12px;
  cursor: pointer;
}
.action-link:hover {
  color: #66b1ff;
}
.action-link.action-link-unconfigured {
  color: #e6a23c;
}
.action-link.action-link-unconfigured:hover {
  color: #ebb563;
}
.action-arrow {
  display: inline-flex;
  align-items: center;
}
.column-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
:deep(.tag-count-column .cell) {
  padding: 0;
}
.title-link {
  color: #409eff;
  text-decoration: none;
}
.analysis-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.analysis-text:hover {
  color: #409eff;
}
.title-link:hover {
  text-decoration: underline;
}
</style>
