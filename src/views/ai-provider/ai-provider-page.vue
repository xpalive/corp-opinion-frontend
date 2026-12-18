<template>
  <div class="ai-provider-page">
    <div class="toolbar">
      <el-button @click="_refresh">刷新</el-button>
    </div>

    <div v-if="!providerList.length" class="empty">暂无 AI 搜索供应商</div>
    <div v-else class="provider-cards">
      <el-card
        v-for="item in providerList"
        :key="item.id"
        class="provider-card"
        :class="{ active: item.id === selectedId, disabled: !item.enabled }"
        shadow="hover"
        @click="_select(item)"
      >
        <div class="card-header">
          <el-icon :size="26">
            <component :is="iconMap[iconOf(item.icon)]" />
          </el-icon>
          <span class="card-name">{{ item.ai_name }}</span>
          <el-tag v-if="!item.enabled" type="info" size="small">已禁用</el-tag>
        </div>
        <div class="card-sort">排序：{{ item.sort }}</div>
        <div class="card-actions" @click.stop>
          <el-button link type="primary" size="small" @click="_openEdit(item)">修改</el-button>
          <el-button
            link
            :type="item.enabled ? 'warning' : 'success'"
            size="small"
            @click="_toggle(item)"
          >
            {{ item.enabled ? '禁用' : '启用' }}
          </el-button>
        </div>
      </el-card>
    </div>

    <div v-if="selected" class="config-area">
      <div class="config-panel">
        <div class="panel-header">
          <span class="panel-title">配置项模版说明</span>
        </div>
        <JsonCodeEditor v-model="templateText" :readonly="true" />
      </div>
      <div class="config-panel">
        <div class="panel-header">
          <span class="panel-title">配置项</span>
          <span>
            <el-button
              v-if="configEditing"
              link
              type="primary"
              size="small"
              @click="_formatConfig"
            >
              格式化
            </el-button>
            <el-button link type="primary" size="small" @click="_toggleConfigEdit">
              {{ configEditing ? '保存' : '修改' }}
            </el-button>
          </span>
        </div>
        <JsonCodeEditor
          v-model="configText"
          :readonly="!configEditing"
          placeholder="请输入 JSON 配置"
        />
      </div>
    </div>

    <el-dialog v-model="editDialogVisible" title="修改" width="420px">
      <el-form label-width="80px" @submit.prevent>
        <el-form-item label="图标">
          <el-select v-model="editForm.icon" filterable clearable placeholder="默认图标">
            <el-option v-for="key in iconKeys" :key="key" :label="key" :value="key">
              <div class="icon-option">
                <el-icon><component :is="iconMap[key]" /></el-icon>
                <span>{{ key }}</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="editForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="_submitEdit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  aiProviderList,
  updateAiProviderConfig,
  updateAiProviderEnabled,
  updateAiProviderIcon,
  updateAiProviderSort,
  type AiProvider,
} from '@/api/ai-provider.api'
import { iconMap, type IconKey } from '@/utils/icon-map'
import JsonCodeEditor from '@/views/common/components/JsonCodeEditor.vue'

const DEFAULT_ICON: IconKey = 'MagicStick'
const iconKeys = Object.keys(iconMap) as IconKey[]
const iconOf = (icon: string): IconKey =>
  icon && icon in iconMap ? (icon as IconKey) : DEFAULT_ICON

const providerList = ref<AiProvider[]>([])
const selectedId = ref(0)
const selected = computed(() => providerList.value.find((item) => item.id === selectedId.value))
const templateText = ref('')
const configText = ref('')
const configEditing = ref(false)

const _load = async (selectId?: number) => {
  providerList.value = await aiProviderList()
  const target =
    providerList.value.find((item) => item.id === (selectId ?? selectedId.value)) ??
    providerList.value[0]
  selectedId.value = target?.id ?? 0
  templateText.value = target?.config_template ?? ''
  configText.value = target?.config ?? ''
  configEditing.value = false
}

onMounted(() => _load())

const _toggleConfigEdit = () => {
  if (configEditing.value) {
    _saveConfig()
  } else {
    configEditing.value = true
  }
}

// 格式化配置项 JSON；空内容按 {} 处理
const _formatConfig = () => {
  const text = configText.value.trim()
  if (!text) {
    configText.value = '{}'
    return
  }
  try {
    configText.value = JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    ElMessage.error('配置项不是合法的 JSON，无法格式化')
  }
}

// 校验并保存当前配置项；空内容按 {} 保存
const _saveConfig = async () => {
  if (!selected.value) return true
  const config = configText.value.trim() || '{}'
  try {
    JSON.parse(config)
  } catch {
    ElMessage.error('配置项不是合法的 JSON')
    return false
  }
  await updateAiProviderConfig(selected.value.id, config)
  selected.value.config = config
  configText.value = config
  configEditing.value = false
  return true
}

// 离开当前供应商前，保存仍在编辑中的配置项
const _savePending = async () => {
  if (!selected.value) return true
  if (configEditing.value && !(await _saveConfig())) return false
  return true
}

const _select = async (item: AiProvider) => {
  if (item.id === selectedId.value) return
  if (!(await _savePending())) return
  selectedId.value = item.id
  templateText.value = item.config_template
  configText.value = item.config
  configEditing.value = false
}

const _refresh = async () => {
  if (!(await _savePending())) return
  await _load()
}

const _toggle = async (item: AiProvider) => {
  await updateAiProviderEnabled(item.id, !item.enabled)
  item.enabled = !item.enabled
}

const editDialogVisible = ref(false)
const editForm = reactive({
  id: 0,
  icon: '',
  sort: 0,
})

const _openEdit = async (item: AiProvider) => {
  if (!(await _savePending())) return
  editForm.id = item.id
  editForm.icon = item.icon
  editForm.sort = item.sort
  editDialogVisible.value = true
}

const _submitEdit = async () => {
  try {
    await updateAiProviderIcon(editForm.id, editForm.icon)
    await updateAiProviderSort(editForm.id, editForm.sort)
    editDialogVisible.value = false
    await _load(editForm.id)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

onBeforeRouteLeave(() => _savePending())
</script>

<style scoped>
.ai-provider-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.toolbar {
  display: flex;
  gap: 8px;
}
.empty {
  color: #909399;
  padding: 24px 0;
}
.provider-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.provider-card {
  width: 240px;
  cursor: pointer;
  border: 1px solid #e4e7ed;
}
.provider-card.active {
  border-color: #409eff;
  box-shadow: 0 0 0 1px #409eff inset;
}
.provider-card.disabled {
  background: #f5f7fa;
  opacity: 0.75;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-name {
  flex: 1;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-sort {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
.card-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
.config-area {
  display: flex;
  gap: 16px;
  align-items: stretch;
  height: clamp(360px, 50vh, 560px);
}
.config-panel {
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.panel-header {
  flex: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.panel-title {
  font-weight: 600;
}
.icon-option {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
