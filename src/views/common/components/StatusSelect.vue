<!-- views/common/components/StatusSelect.vue -->
<template>
  <el-select
    v-model="modelValue"
    placeholder="请选择业务类型"
    clearable
    @change="handleChange"
    style="width: 200px"
  >
    <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
  </el-select>
</template>

<script setup lang="ts">
import { DATA_OWNER_MAP_OPTIONS } from '@/utils/common.const'
import { computed } from 'vue'

// 这个 StatusOption 只是类型，可选；删掉也能运行
type StatusOption = {
  label: string
  value: string
}

const props = defineProps<{
  modelValue?: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [val: string | null]
  change: [val: string | null]
}>()

const options: StatusOption[] = DATA_OWNER_MAP_OPTIONS

const modelValue = computed({
  get() {
    return props.modelValue ?? null
  },
  set(val: string | null) {
    emit('update:modelValue', val)
  },
})

const handleChange = (val: string | null) => {
  emit('change', val)
}
</script>
