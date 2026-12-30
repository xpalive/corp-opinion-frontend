<template>
  <el-collapse class="prompt-replay">
    <el-collapse-item title="搜索提示词" name="prompt">
      <pre v-if="prompt" class="prompt-replay-content">{{ prompt }}</pre>
      <div v-else class="prompt-replay-empty">原提示词不存在或已删除，无法回放</div>
    </el-collapse-item>
  </el-collapse>
</template>

<script setup lang="ts">
defineProps<{
  prompt?: string | null
}>()
</script>

<style scoped>
.prompt-replay {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #f5f7fa;
  padding: 0 12px;
}
.prompt-replay :deep(.el-collapse-item__header),
.prompt-replay :deep(.el-collapse-item__wrap) {
  background: transparent;
  border-bottom: none;
}
.prompt-replay-content {
  margin: 0;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}
.prompt-replay-empty {
  font-size: 13px;
  color: #909399;
}
</style>
