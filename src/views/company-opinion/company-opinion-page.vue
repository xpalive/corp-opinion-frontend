<template>
  <div class="company-opinion-page">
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
        :name="provider.ai_name"
      >
        <template #label>
          <el-badge
            class="provider-tab-badge"
            :value="providerCounts[provider.ai_name] ?? 0"
            :hidden="
              provider.ai_name !== aiProvider ||
              providerCounts[provider.ai_name] === undefined
            "
          >
            {{ provider.ai_name }}
          </el-badge>
        </template>
      </el-tab-pane>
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
      <component
        :is="resultPanel"
        v-if="resultPanel && selectedId"
        :key="`${aiProvider}-${selectedId}`"
        :result-id="selectedId"
      />
      <div v-else class="panel-placeholder">请选择企业查看结果</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  opinionDeleteResult,
  opinionPaginated,
  type OpinionCard,
  type OpinionQueryParam,
} from '@/api/company-opinion.api'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import type { PageData, PageQuery } from '@/types/common.type'
import { providerPanels } from '@/utils/provider-panels'

const PAGE_SIZE = 5

const dataOwnerStore = useDataOwnerStore()
const ownerList = computed(() => dataOwnerStore.ownerList ?? [])
const providerList = ref<AiProvider[]>([])

const dataOwner = ref('')
const aiProvider = ref('')
const resultPanel = computed(() => providerPanels[aiProvider.value])

const pageData = ref<PageData<OpinionCard>>()
const pageQuery = ref<PageQuery>({ page: 1, size: PAGE_SIZE })
const selectedId = ref(0)
const loading = ref(false)
const searchForm = ref({ company_name: '', company_credit_code: '' })
const searchTimeRange = ref<[string, string] | null>(null)
// 当前选中供应商（二级 tab）在当前数据归属下的数据量，仅当前 tab 展示角标
const providerCounts = ref<Record<string, number>>({})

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
    const data = await opinionPaginated(_buildQuery(), pageQuery.value)
    if (dataOwner.value !== owner || aiProvider.value !== provider) return
    pageData.value = data
    providerCounts.value = { ...providerCounts.value, [provider]: data.total }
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
  providerCounts.value = {}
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
    await opinionDeleteResult(item.id)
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
.company-opinion-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.provider-tabs {
  margin-top: -20px;
}
.provider-tab-badge {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}
.provider-tab-badge :deep(.el-badge__content) {
  position: static;
  transform: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
  width: 16px;
  height: 16px;
  padding: 0;
  font-size: 11px;
  line-height: 16px;
  border-radius: 4px;
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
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
