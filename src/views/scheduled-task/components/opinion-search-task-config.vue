<template>
  <el-form-item label="数据归属" required>
    <StatusSelect v-model="dataOwner" />
  </el-form-item>
  <el-form-item label="AI搜索供应商" required>
    <el-select v-model="providerId" placeholder="请选择" clearable style="width: 320px">
      <el-option
        v-for="item in providerList"
        :key="item.id"
        :label="item.ai_name"
        :value="item.id"
      />
    </el-select>
  </el-form-item>
  <el-form-item label="关键词分类" required>
    <el-select
      v-model="dataCategory"
      placeholder="请选择关键词分类"
      clearable
      filterable
      style="width: 320px"
    >
      <el-option
        v-for="item in categoryOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </el-form-item>
  <el-form-item label="提示词" required>
    <el-select v-model="promptId" placeholder="请选择提示词" clearable style="width: 320px">
      <el-option v-for="item in prompts" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
  </el-form-item>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import { companyPaginated } from '@/api/company.api'
import { promptPaginated, type Prompt } from '@/api/prompt.api'
import { tagCategories, tagSubNames } from '@/api/tag.api'
import StatusSelect from '@/views/common/components/StatusSelect.vue'

const props = defineProps<{
  modelValue: Record<string, unknown>
}>()

const emit = defineEmits<{
  'update:modelValue': [val: Record<string, unknown>]
}>()

const providerList = ref<AiProvider[]>([])
const prompts = ref<Prompt[]>([])
const categoryOptions = ref<{ label: string; value: string }[]>([])
const firstCompanyName = ref('')
const keywordText = ref('')

const dataOwner = computed({
  get() {
    return (props.modelValue.data_owner as string) ?? ''
  },
  set(val: string | null) {
    emit('update:modelValue', { ...props.modelValue, data_owner: val ?? '' })
  },
})

const providerId = computed({
  get() {
    return (props.modelValue.provider_id as number | undefined) ?? undefined
  },
  set(val: number | undefined) {
    emit('update:modelValue', { ...props.modelValue, provider_id: val || undefined })
  },
})

const dataCategory = computed({
  get() {
    return (props.modelValue.data_category as string) ?? ''
  },
  set(val: string) {
    emit('update:modelValue', { ...props.modelValue, data_category: val || '' })
  },
})

const promptId = computed({
  get() {
    return (props.modelValue.prompt_id as number | undefined) ?? undefined
  },
  set(val: number | undefined) {
    emit('update:modelValue', { ...props.modelValue, prompt_id: val || undefined })
  },
})

const selectedPrompt = computed(() => prompts.value.find((item) => item.id === promptId.value))

const previewPrompt = computed(() => {
  const content = selectedPrompt.value?.content ?? ''
  if (!content) return ''
  const values = [firstCompanyName.value, keywordText.value]
  let index = 0
  return content.replace(/\$[^$]*\$/g, (match) => values[index++] || match)
})

watch(
  dataOwner,
  async (owner) => {
    if (!owner) {
      firstCompanyName.value = ''
      return
    }
    const companyPage = await companyPaginated({ data_owner: owner }, { page: 1, size: 1 })
    firstCompanyName.value = companyPage.items[0]?.company_name ?? ''
  },
  { immediate: true },
)

watch(
  dataCategory,
  async (category) => {
    keywordText.value = category ? await tagSubNames(category) : ''
  },
  { immediate: true },
)

const _loadCategories = async () => {
  const categories = await tagCategories()
  categoryOptions.value = categories.map((category) => ({ label: category, value: category }))
}

onMounted(async () => {
  providerList.value = await aiProviderList(true)
  const page = await promptPaginated({ page: 1, size: 100 })
  prompts.value = page.items
  await _loadCategories()
})

const validate = () => {
  if (!props.modelValue.data_owner) {
    ElMessage.warning('请选择数据归属')
    return false
  }
  if (!props.modelValue.provider_id) {
    ElMessage.warning('请选择AI搜索供应商')
    return false
  }
  if (!props.modelValue.data_category) {
    ElMessage.warning('请选择关键词分类')
    return false
  }
  if (!props.modelValue.prompt_id) {
    ElMessage.warning('请选择提示词')
    return false
  }
  return true
}

const getPreview = () => previewPrompt.value

defineExpose({ validate, getPreview })
</script>

<style scoped>
.prompt-preview {
  display: -webkit-box;
  width: 420px;
  height: 110px;
  box-sizing: border-box;
  margin: 0;
  padding: 10px 12px;
  overflow: hidden;
  background: #f5f7fa;
  border-radius: 4px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}
.prompt-preview:hover {
  color: #409eff;
}
</style>
