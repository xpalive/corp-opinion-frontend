<template>
  <div class="company-opinion-page">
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

    <div class="result-cards-wrap">
      <el-button
        class="page-btn"
        circle
        :disabled="pageQuery.page <= 1"
        @click="_prevPage"
      >
        <el-icon><ArrowLeft /></el-icon>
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
        class="page-btn"
        circle
        :disabled="pageQuery.page >= (pageData?.total_pages ?? 0)"
        @click="_nextPage"
      >
        <el-icon><ArrowRight /></el-icon>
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
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  opinionDeleteResult,
  opinionPaginated,
  type OpinionCard,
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

const _load = async () => {
  if (!dataOwner.value || !aiProvider.value) return
  loading.value = true
  try {
    pageData.value = await opinionPaginated(
      { data_owner: dataOwner.value, ai_provider: aiProvider.value },
      pageQuery.value,
    )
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

const _onTabChange = () => {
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
.result-cards-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}
.page-btn {
  flex: none;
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
