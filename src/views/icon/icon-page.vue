<template>
  <div class="icon-preview-wrap">
    <div v-for="item in iconList" :key="item" class="icon-item">
      <el-icon size="24">
        <component :is="iconMap[item]" />
      </el-icon>
      <span class="icon-name">{{ item }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { iconMap, type IconKey } from '@/utils/icon-map'
import { onMounted, ref } from 'vue'

const iconList = ref<IconKey[]>([])

onMounted(async () => {
  iconList.value = Object.keys(iconMap) as IconKey[]
})
</script>

<style scoped>
.icon-preview-wrap {
  display: grid; /* 使用网格二维布局 */
  grid-template-columns: repeat(
    auto-fill,
    minmax(110px, 1fr)
  ); /* 自动填充列，每列最小110px，富余空间自动拉伸 */
  gap: 12px; /* 网格子项之间的间距（行、列间距统一12px） */
}
.icon-item {
  display: flex; /* 内部使用弹性布局 */
  flex-direction: column; /* 弹性方向垂直排列（图标在上、文字在下） */
  align-items: center; /* 水平居中对齐内部元素 */
  gap: 8px; /* 子元素之间间距 8px */
  padding: 16px 8px; /* 上下内边距16px，左右8px */
  border: 1px solid #e4e7ed; /* 浅灰色边框 */
  border-radius: 8px; /* 圆角 8px */
  background: #fff; /* 背景白色 */
  cursor: default; /* 鼠标悬浮时为默认箭头，不显示手型 */
  transition: all 0.2s; /* 所有属性变化，0.2秒平滑过渡动画 */
}
.icon-item:hover {
  border-color: #409eff; /* hover 时边框改为主题蓝色 */
  box-shadow: 0 2px 10px rgba(64, 158, 255, 0.12); /* hover 增加浅蓝色阴影 */
}
.icon-name {
  font-size: 12px; /* 文字大小12px */
  color: #606266; /* 文字灰色 */
  word-break: break-all; /* 长英文名称强制换行，防止溢出 */
  text-align: center; /* 文字居中 */
}
</style>
