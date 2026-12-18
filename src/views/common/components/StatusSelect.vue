<!-- views/common/components/StatusSelect.vue -->
<template>
  <el-select
    v-model="modelValue"
    placeholder="请选择数据归属"
    clearable
    @change="handleChange"
    style="width: 200px"
  >
    <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
  </el-select>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDataOwnerStore } from '@/stores/data-owner.store'

const props = defineProps<{
  modelValue?: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [val: string | null]
  change: [val: string | null]
}>()

const dataOwnerStore = useDataOwnerStore()

onMounted(() => {
  dataOwnerStore.loadOwnerList()
})

const options = computed(() =>
  (dataOwnerStore.ownerList ?? []).map((item) => ({ label: item.name, value: item.code })),
)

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
