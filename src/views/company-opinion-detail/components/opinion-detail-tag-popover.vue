<template>
  <el-popover
    v-model:visible="visible"
    :trigger="mode === 'count' ? 'hover' : 'click'"
    :width="mode === 'count' ? 300 : 420"
    placement="left"
  >
    <template #reference>
      <span v-if="mode === 'count'" class="tag-count-trigger">{{ count ?? 0 }}</span>
      <span v-else class="action-link">打标签</span>
    </template>

    <div class="tag-panel">
      <div class="tag-panel-header">
        <span class="tag-panel-title">已打标签</span>
        <el-button class="tag-panel-close" link size="small" @click="visible = false">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      <div v-if="tags.length" class="tag-list">
        <el-tag
          v-for="tag in tags"
          :key="tag.id"
          closable
          :disable-transitions="true"
          @close="_remove(tag)"
        >
          {{ tag.tag_name }} / {{ tag.sub_tag_name }}
        </el-tag>
      </div>
      <div v-else class="tag-empty">暂无标签</div>

      <template v-if="mode !== 'count'">
        <div class="tag-panel-title">添加标签</div>
        <el-cascader
          ref="cascaderRef"
          v-model="cascaderValue"
          :options="options"
          :props="{ expandTrigger: 'hover' }"
          :teleported="false"
          placeholder="请选择 一级标签 / 二级标签"
          style="width: 100%"
          @change="_onCascaderChange"
        />
      </template>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { Close } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  opinionDetailTagAdd,
  opinionDetailTagList,
  opinionDetailTagRemove,
  type OpinionDetailTag,
} from '@/api/company-opinion.api'
import { tagTree } from '@/api/tag.api'

interface CascaderOption {
  value: string | number
  label: string
  children?: CascaderOption[]
}

const props = defineProps<{
  detailId: number
  dataCategory: string | null
  mode?: 'button' | 'count'
  count?: number
}>()

const emit = defineEmits<{
  changed: [count: number]
  statusChanged: [status: number]
}>()

const visible = ref(false)
const tags = ref<OpinionDetailTag[]>([])
const options = ref<CascaderOption[]>([])
const cascaderValue = ref<(string | number)[]>([])
const cascaderRef = ref<{ togglePopperVisible: (visible?: boolean) => void }>()

const _loadOptions = async () => {
  if (options.value.length) return
  const tags = await tagTree(props.dataCategory || undefined)
  options.value = tags.map((tag) => ({
    value: tag.id,
    label: tag.name,
    children: tag.children.map((sub) => ({
      value: sub.id,
      label: sub.name,
    })),
  }))
}

const _loadTags = async () => {
  tags.value = await opinionDetailTagList(props.detailId)
  emit('changed', tags.value.length)
}

watch(visible, async (show) => {
  if (!show) return
  try {
    if (props.mode !== 'count') {
      await _loadOptions()
      cascaderValue.value = []
    }
    await _loadTags()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
})

const _keepDropdownOpen = () => {
  nextTick(() => cascaderRef.value?.togglePopperVisible(true))
}

const _onCascaderChange = async (value: (string | number)[] | null) => {
  if (!value || value.length !== 2) return
  _keepDropdownOpen()
  const [tag_id, sub_tag_id] = value
  try {
    await opinionDetailTagAdd(props.detailId, {
      data_category: props.dataCategory ?? '',
      tag_id: Number(tag_id),
      sub_tag_id: Number(sub_tag_id),
    })
    ElMessage.success('打标签成功')
    cascaderValue.value = []
    await _loadTags()
    emit('statusChanged', 2)
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    _keepDropdownOpen()
  }
}

const _remove = async (tag: OpinionDetailTag) => {
  try {
    await opinionDetailTagRemove(tag.id)
    ElMessage.success('已移除标签')
    await _loadTags()
    emit('statusChanged', 2)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<style scoped>
.tag-count-trigger {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  line-height: 23px;
  color: #409eff;
  cursor: pointer;
}
.action-link {
  color: #409eff;
  font-size: 12px;
  cursor: pointer;
}
.action-link:hover {
  color: #66b1ff;
}
.tag-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.tag-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tag-panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}
.tag-panel-close {
  height: auto;
  padding: 0;
  color: #909399;
}
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag-empty {
  font-size: 12px;
  color: #909399;
}
</style>
