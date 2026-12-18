<template>
  <el-popover
    placement="top-start"
    :width="width"
    trigger="hover"
    popper-class="long-text-popover"
  >
    <template #reference>
      <slot />
    </template>
    <pre class="long-text-popover-content">{{ content }}</pre>
  </el-popover>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    content: string
    width?: number
  }>(),
  {
    width: 560,
  },
)
</script>

<style>
.el-popover.long-text-popover.el-popper {
  background: #f4f9ff;
  border-color: #b3d8ff;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
}
.long-text-popover.el-popper .el-popper__arrow::before {
  background: #f4f9ff;
  border-color: #b3d8ff;
}
.long-text-popover .long-text-popover-content {
  margin: 0;
  max-height: 360px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
}
</style>
