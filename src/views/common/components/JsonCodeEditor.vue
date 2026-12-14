<template>
  <div class="json-editor" :class="{ readonly }">
    <pre ref="highlightRef" class="json-editor__highlight" v-html="highlighted"></pre>
    <textarea
      ref="inputRef"
      class="json-editor__input"
      :value="modelValue"
      :readonly="readonly"
      :placeholder="placeholder"
      spellcheck="false"
      @input="_onInput"
      @scroll="_syncScroll"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  modelValue: string
  readonly?: boolean
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [val: string]
}>()

const highlightRef = ref<HTMLElement>()
const inputRef = ref<HTMLTextAreaElement>()

const _onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}

// 高亮层跟随输入框滚动，保证文字重叠对齐
const _syncScroll = () => {
  const highlight = highlightRef.value
  const input = inputRef.value
  if (!highlight || !input) return
  highlight.scrollTop = input.scrollTop
  highlight.scrollLeft = input.scrollLeft
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// 找到行内注释起点，忽略字符串里的 //
const findCommentIndex = (line: string) => {
  let inString = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"' && line[i - 1] !== '\\') inString = !inString
    if (!inString && char === '/' && line[i + 1] === '/') return i
  }
  return -1
}

const highlightCode = (code: string) =>
  escapeHtml(code).replace(
    /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g,
    (match, str: string | undefined, colon: string | undefined) => {
      if (str) {
        return colon
          ? `<span class="json-key">${str}</span>${colon}`
          : `<span class="json-string">${str}</span>`
      }
      return `<span class="json-value">${match}</span>`
    },
  )

const highlighted = computed(() => {
  const text = props.modelValue
  const html = text
    .split('\n')
    .map((line) => {
      const index = findCommentIndex(line)
      if (index < 0) return highlightCode(line)
      return (
        highlightCode(line.slice(0, index)) +
        `<span class="json-comment">${escapeHtml(line.slice(index))}</span>`
      )
    })
    .join('\n')
  // 末尾是换行时补一个空格，避免最后一行高度塌陷
  return text.endsWith('\n') ? `${html} ` : html
})
</script>

<style scoped>
.json-editor {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}
.json-editor__highlight,
.json-editor__input {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 12px;
  border: 0;
  box-sizing: border-box;
  font-family: Consolas, Monaco, monospace;
  font-size: 13px;
  line-height: 1.6;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-all;
}
.json-editor__highlight {
  overflow: hidden;
  pointer-events: none;
  color: #303133;
}
.json-editor__input {
  width: 100%;
  height: 100%;
  resize: none;
  outline: none;
  background: transparent;
  color: transparent;
  caret-color: #303133;
  overflow: auto;
  scrollbar-width: none;
}
.json-editor__input::-webkit-scrollbar {
  display: none;
}
.json-editor__input::placeholder {
  color: #a8abb2;
}
.json-editor__input::selection {
  background: rgba(64, 158, 255, 0.25);
}
.json-editor.readonly .json-editor__input {
  caret-color: transparent;
  cursor: default;
}
:deep(.json-comment) {
  color: #909399;
}
:deep(.json-key) {
  color: #409eff;
}
:deep(.json-string) {
  color: #67c23a;
}
:deep(.json-value) {
  color: #e6a23c;
}
</style>
