<template>
  <el-select
    v-model="modelValue"
    placeholder="请选择Cron表达式"
    clearable
    style="width: 240px"
    @change="handleChange"
  >
    <el-option
      v-for="item in options"
      :key="item.id"
      :label="item.description"
      :value="item.expression"
    />
  </el-select>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { cronExpressionList, type CronExpression } from '@/api/cron-expression.api'

const props = defineProps<{
  modelValue?: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [val: string | null]
  change: [val: CronExpression | null]
}>()

const options = ref<CronExpression[]>([])

onMounted(async () => {
  options.value = await cronExpressionList()
})

const modelValue = computed({
  get() {
    return props.modelValue ?? null
  },
  set(val: string | null) {
    emit('update:modelValue', val)
  },
})

const handleChange = (val: string | null) => {
  emit('change', options.value.find((item) => item.expression === val) ?? null)
}
</script>
