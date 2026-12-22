<template>
  <el-popover
    v-model:visible="visible"
    placement="top-start"
    :width="width"
    trigger="hover"
    popper-class="long-text-popover"
  >
    <template #reference>
      <slot />
    </template>
    <div class="long-text-popover-body">
      <button
        type="button"
        class="long-text-popover-close"
        aria-label="关闭"
        @click="visible = false"
      >
        ×
      </button>
      <pre class="long-text-popover-content">{{ content }}</pre>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    content: string
    width?: number
  }>(),
  {
    width: 560,
  },
)

const visible = ref(false)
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
.long-text-popover .long-text-popover-body {
  position: relative;
}
.long-text-popover .long-text-popover-close {
  position: absolute;
  top: 0;
  right: -3px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: #f4f9ff;
  color: #909399;
  font-size: 16px;
  line-height: 16px;
  cursor: pointer;
}
.long-text-popover .long-text-popover-close:hover {
  color: #409eff;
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
  scrollbar-width: thin;
}
.long-text-popover .long-text-popover-content::-webkit-scrollbar {
  width: 16px;
}
</style>
