<template>
  <div v-if="loading" class="panel-tip">加载中...</div>
  <div v-else-if="detail" class="opinion-result">
    <div class="result-header">
      <span class="company">{{ detail.company_name }}</span>
      <span class="meta">搜索时间：{{ detail.search_time }}</span>
      <span class="meta">下次更新时间：{{ detail.next_update_time }}</span>
    </div>

    <PromptReplay :prompt="detail.prompt" />

    <div class="markdown-body" v-html="contentHtml"></div>

    <div class="reference-section">
      <div class="section-title">参考列表（{{ detail.references.length }}）</div>
      <div v-if="!detail.references.length" class="panel-tip">暂无参考数据</div>
      <div v-for="ref in detail.references" :key="ref.id" class="reference-item">
        <div class="ref-title">
          <a :href="ref.url" target="_blank" rel="noopener noreferrer">
            {{ ref.title || ref.url }}
          </a>
        </div>
        <div v-if="ref.type || ref.website || ref.date" class="ref-meta">
          <span v-if="ref.type">{{ ref.type }}</span>
          <span v-if="ref.website">{{ ref.website }}</span>
          <span v-if="ref.date">{{ ref.date }}</span>
        </div>
        <div v-if="ref.content" class="ref-content">{{ ref.content }}</div>
      </div>
    </div>
  </div>
  <div v-else class="panel-tip">暂无结果</div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { ElMessage } from 'element-plus'
import { opinionCacheResultDetail, type OpinionResultDetail } from '@/api/company-opinion.api'
import PromptReplay from './prompt-replay.vue'

const props = defineProps<{
  resultId: number
}>()

const detail = ref<OpinionResultDetail>()
const loading = ref(false)

const contentHtml = computed(() => {
  const content = detail.value?.content ?? ''
  return DOMPurify.sanitize(marked.parse(content, { async: false }) as string)
})

onMounted(async () => {
  loading.value = true
  try {
    detail.value = await opinionCacheResultDetail({
      result_id: props.resultId,
    })
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.panel-tip {
  padding: 24px 0;
  text-align: center;
  color: #909399;
}
.opinion-result {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.result-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}
.company {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.meta {
  color: #909399;
}
.markdown-body {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.7;
  color: #303133;
  overflow-wrap: break-word;
}
.markdown-body :deep(h1) {
  font-size: 20px;
  margin: 12px 0 8px;
}
.markdown-body :deep(h2) {
  font-size: 18px;
  margin: 12px 0 8px;
}
.markdown-body :deep(h3) {
  font-size: 16px;
  margin: 10px 0 6px;
}
.markdown-body :deep(p) {
  margin: 8px 0;
}
.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}
.markdown-body :deep(table) {
  width: 100%;
  margin: 8px 0;
  border-collapse: collapse;
  font-size: 13px;
}
.markdown-body :deep(th),
.markdown-body :deep(td) {
  border: 1px solid #dcdfe6;
  padding: 6px 8px;
  text-align: left;
}
.markdown-body :deep(th) {
  background: #eef5ff;
}
.markdown-body :deep(code) {
  padding: 1px 4px;
  background: #e8eef7;
  border-radius: 3px;
  font-family: Consolas, Monaco, monospace;
}
.markdown-body :deep(pre) {
  padding: 10px;
  background: #eef1f6;
  border-radius: 4px;
  overflow: auto;
}
.markdown-body :deep(blockquote) {
  margin: 8px 0;
  padding: 4px 12px;
  background: #f4f9ff;
  border-left: 3px solid #b3d8ff;
  color: #606266;
}
.markdown-body :deep(a) {
  color: #409eff;
  text-decoration: none;
}
.markdown-body :deep(img) {
  max-width: 100%;
}
.section-title {
  margin-bottom: 8px;
  font-weight: 600;
  color: #303133;
}
.reference-item {
  margin-bottom: 8px;
  padding: 10px 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}
.ref-title a {
  color: #409eff;
  font-weight: 500;
  text-decoration: none;
}
.ref-title a:hover {
  text-decoration: underline;
}
.ref-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.5;
  color: #909399;
}
.ref-content {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
