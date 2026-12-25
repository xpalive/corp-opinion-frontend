<template>
  <div class="custom-search-page">
    <el-form label-width="110px" class="search-form">
      <div class="search-panel">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="数据归属">
              <StatusSelect v-model="dataOwner" @change="_onOwnerChange" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="AI搜索供应商">
              <el-select v-model="providerId" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="item in providerList"
                  :key="item.id"
                  :label="item.ai_name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提示词">
              <el-select
                v-model="promptId"
                placeholder="请选择提示词"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in prompts"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="section-divider"></div>

        <div class="param-group-title">提示词参数</div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="企业名称">
              <el-autocomplete
                v-model="companyName"
                :fetch-suggestions="_queryCompanies"
                value-key="company_name"
                placeholder="请输入企业名称"
                clearable
                style="width: 100%"
                @input="_onCompanyInput"
                @select="_onCompanySelect"
                @blur="_validateCompany"
                @clear="_onCompanyInput"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关键词分类">
              <el-select
                v-model="dataCategory"
                placeholder="请选择关键词分类"
                clearable
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="item in dataCategoryOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="search-actions">
          <el-checkbox v-model="forceSearch">强制搜索（忽略下次更新时间）</el-checkbox>
          <el-button type="primary" :loading="loading" @click="_search">搜索</el-button>
        </div>
      </div>
    </el-form>

    <el-collapse v-if="selectedPrompt" v-model="promptCollapse" class="processed-prompt">
      <el-collapse-item title="处理后的提示词" name="prompt">
        <pre class="processed-prompt-content">{{ processedPrompt }}</pre>
      </el-collapse-item>
    </el-collapse>

    <div class="result-panel">
      <component
        :is="resultPanel"
        v-if="resultPanel && resultId"
        :key="`${providerName}-${resultId}-${resultVersion}`"
        :result-id="resultId"
      />
      <div v-else-if="resultId" class="panel-placeholder">该供应商暂不支持结果展示</div>
      <div v-else class="panel-placeholder">请选择企业并搜索</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import { companyPaginated, type Company } from '@/api/company.api'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import { opinionSearch } from '@/api/company-opinion.api'
import { promptList as fetchPromptList, type Prompt } from '@/api/prompt.api'
import { tagCategories, tagSubNames } from '@/api/tag.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import StatusSelect from '@/views/common/components/StatusSelect.vue'
import { providerPanels } from '@/utils/provider-panels'

const dataOwnerStore = useDataOwnerStore()

const dataOwner = ref<string | null>('')
const companyName = ref('')
const selectedCompany = ref<Company | null>(null)
const suggestions = ref<Company[]>([])
const providerList = ref<AiProvider[]>([])
const providerId = ref(0)
const prompts = ref<Prompt[]>([])
const promptId = ref(0)
const promptCollapse = ref(['prompt'])
const dataCategory = ref('')
const forceSearch = ref(false)
const dataCategoryOptions = ref<{ label: string; value: string; names: string }[]>([])

const loading = ref(false)
const resultId = ref(0)
const resultVersion = ref(0)

const providerName = computed(
  () => providerList.value.find((item) => item.id === providerId.value)?.ai_name ?? '',
)
const resultPanel = computed(() => providerPanels[providerName.value])
const selectedPrompt = computed(() => prompts.value.find((item) => item.id === promptId.value))
// 与后端 PromptService.replace_placeholders 一致：按 $...$ 顺序替换为企业名称、关键词名称
const processedPrompt = computed(() => {
  const content = selectedPrompt.value?.content ?? ''
  const name = selectedCompany.value?.company_name ?? companyName.value.trim()
  if (!content || !name) return content
  const values = [name]
  const keywordNames = dataCategoryOptions.value.find(
    (item) => item.value === dataCategory.value,
  )?.names
  if (keywordNames) values.push(keywordNames)
  let index = 0
  return content.replace(/\$[^$]*\$/g, (match) => values[index++] ?? match)
})

const _loadPrompts = async () => {
  if (!dataOwner.value) {
    prompts.value = []
    promptId.value = 0
    return
  }
  prompts.value = await fetchPromptList(dataOwner.value)
  if (!prompts.value.some((item) => item.id === promptId.value)) {
    promptId.value = prompts.value[0]?.id ?? 0
  }
}

const _loadKeywordOptions = async () => {
  const categories = await tagCategories()
  const list = await Promise.all(
    categories.map(async (category) => {
      const names = await tagSubNames(category)
      return { label: category, value: category, names }
    }),
  )
  dataCategoryOptions.value = list.filter((item) => item.names)
}

onMounted(async () => {
  await dataOwnerStore.loadOwnerList()
  dataOwner.value = dataOwnerStore.ownerList?.[0]?.code ?? ''
  providerList.value = await aiProviderList(true)
  providerId.value = providerList.value[0]?.id ?? 0
  await _loadPrompts()
  await _loadKeywordOptions()
})

const _onOwnerChange = async () => {
  companyName.value = ''
  selectedCompany.value = null
  suggestions.value = []
  promptId.value = 0
  resultId.value = 0
  await _loadPrompts()
}

const _onCompanyInput = () => {
  if (selectedCompany.value?.company_name !== companyName.value) {
    selectedCompany.value = null
  }
}

const _queryCompanies = async (query: string, cb: (items: Company[]) => void) => {
  if (!dataOwner.value) {
    cb([])
    return
  }
  try {
    const data = await companyPaginated(
      { company_name: query, data_owner: dataOwner.value },
      { page: 1, size: 20 },
    )
    suggestions.value = data.items
    cb(data.items)
  } catch (e) {
    ElMessage.error((e as Error).message)
    cb([])
  }
}

const _onCompanySelect = (item: Company) => {
  selectedCompany.value = item
}

// 输入的企业必须存在于当前数据归属的企业列表中
const _validateCompany = () => {
  const name = companyName.value.trim()
  if (!name) {
    selectedCompany.value = null
    return false
  }
  if (selectedCompany.value?.company_name === name) return true
  const match = suggestions.value.find((item) => item.company_name === name)
  if (match) {
    selectedCompany.value = match
    return true
  }
  ElMessage.warning('该企业不在当前数据归属的企业列表中')
  companyName.value = ''
  selectedCompany.value = null
  return false
}

const _search = async () => {
  if (!dataOwner.value) {
    ElMessage.warning('请选择数据归属')
    return
  }
  if (!companyName.value.trim()) {
    ElMessage.warning('请选择企业名称')
    return
  }
  if (!_validateCompany() || !selectedCompany.value) return
  if (!providerId.value) {
    ElMessage.warning('请选择AI搜索供应商')
    return
  }
  if (!promptId.value) {
    ElMessage.warning('请选择提示词')
    return
  }
  if (!dataCategory.value) {
    ElMessage.warning('请选择关键词分类')
    return
  }
  loading.value = true
  const mask = ElLoading.service({ fullscreen: true, text: '搜索中，请稍候...' })
  try {
    resultId.value = await opinionSearch({
      company_id: selectedCompany.value.id,
      provider_id: providerId.value,
      prompt_id: promptId.value || undefined,
      data_category: dataCategory.value || undefined,
      force: forceSearch.value,
    })
    resultVersion.value++
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    loading.value = false
    mask.close()
  }
}
</script>

<style scoped>
.custom-search-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.search-panel {
  padding: 16px 16px 4px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #fff;
}
.section-divider {
  height: 1px;
  margin-bottom: 16px;
  background: #e4e7ed;
}
.param-group-title {
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}
.search-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.processed-prompt {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #f5f7fa;
  padding: 0 12px;
}
.processed-prompt :deep(.el-collapse-item__header),
.processed-prompt :deep(.el-collapse-item__wrap) {
  background: transparent;
  border-bottom: none;
}
.processed-prompt-content {
  margin: 0;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}
.result-panel {
  min-height: 120px;
  padding: 12px;
  border: 1px solid #b3d8ff;
  border-radius: 6px;
  background: #f4f9ff;
}
.panel-placeholder {
  padding: 32px 0;
  text-align: center;
  color: #909399;
}
</style>
