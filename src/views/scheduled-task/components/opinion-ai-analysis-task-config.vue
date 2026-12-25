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
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { aiProviderList, type AiProvider } from '@/api/ai-provider.api'
import StatusSelect from '@/views/common/components/StatusSelect.vue'

const props = defineProps<{
  modelValue: Record<string, unknown>
}>()

const emit = defineEmits<{
  'update:modelValue': [val: Record<string, unknown>]
}>()

const providerList = ref<AiProvider[]>([])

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

onMounted(async () => {
  providerList.value = await aiProviderList(true)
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
  return true
}

defineExpose({ validate })
</script>
