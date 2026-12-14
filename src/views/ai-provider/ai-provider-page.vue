<template>
  <div class="ai-provider-page">
    <div class="toolbar">
      <el-button type="primary" @click="_openAdd">新增</el-button>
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
          <span class="card-name">{{ item.name }}</span>
          <el-tag v-if="!item.enabled" type="info" size="small">已禁用</el-tag>
        </div>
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
          <el-button link type="danger" size="small" @click="_remove(item)">删除</el-button>
        </div>
      </el-card>
    </div>

    <div v-if="selected" class="config-area">
      <div class="config-panel">
        <div class="panel-header">
          <span class="panel-title">配置项模版说明</span>
          <span>
            <el-button
              v-if="templateEditing"
              link
              type="primary"
              size="small"
              @click="_formatTemplate"
            >
              格式化
            </el-button>
            <el-button link type="primary" size="small" @click="_toggleTemplateEdit">
              {{ templateEditing ? '保存' : '修改' }}
            </el-button>
          </span>
        </div>
        <JsonCodeEditor
          v-model="templateText"
          :readonly="!templateEditing"
          placeholder="请输入 JSONC 模版说明"
        />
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '修改供应商' : '新增供应商'" width="520px">
      <el-form label-width="110px" @submit.prevent>
        <el-form-item label="供应商名称" required>
          <el-input v-model="form.name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="图标">
          <el-select v-model="form.icon" filterable clearable placeholder="默认图标">
            <el-option v-for="key in iconKeys" :key="key" :label="key" :value="key">
              <div class="icon-option">
                <el-icon><component :is="iconMap[key]" /></el-icon>
                <span>{{ key }}</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { applyEdits, format, parse, type ParseError } from 'jsonc-parser'
import {
  addAiProvider,
  aiProviderList,
  removeAiProvider,
  updateAiProvider,
  updateAiProviderConfig,
  updateAiProviderEnabled,
  updateAiProviderTemplate,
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
const templateEditing = ref(false)
const configText = ref('')
const configEditing = ref(false)

const _load = async (selectId?: number) => {
  providerList.value = await aiProviderList()
  const target =
    providerList.value.find((item) => item.id === (selectId ?? selectedId.value)) ??
    providerList.value[0]
  selectedId.value = target?.id ?? 0
  templateText.value = target?.config_template ?? '{}'
  templateEditing.value = false
  configText.value = target?.config ?? ''
  configEditing.value = false
}

onMounted(() => _load())

const _saveTemplate = async () => {
  if (!selected.value) return
  await updateAiProviderTemplate(selected.value.id, templateText.value)
  selected.value.config_template = templateText.value
  templateEditing.value = false
}

const _toggleTemplateEdit = () => {
  if (templateEditing.value) {
    _saveTemplate()
  } else {
    templateEditing.value = true
  }
}

// 格式化 JSONC 模版说明，保留注释
const _formatTemplate = () => {
  const text = templateText.value.trim()
  if (!text) {
    templateText.value = '{}'
    return
  }
  const errors: ParseError[] = []
  parse(text, errors, { allowTrailingComma: true })
  if (errors.length) {
    ElMessage.error('模版说明不是合法的 JSONC，无法格式化')
    return
  }
  const edits = format(text, undefined, { tabSize: 2, insertSpaces: true })
  templateText.value = applyEdits(text, edits)
}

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

// 离开当前供应商前，保存仍在编辑中的内容
const _savePending = async () => {
  if (!selected.value) return true
  if (configEditing.value && !(await _saveConfig())) return false
  if (templateEditing.value) await _saveTemplate()
  return true
}

const _select = async (item: AiProvider) => {
  if (item.id === selectedId.value) return
  if (!(await _savePending())) return
  selectedId.value = item.id
  templateText.value = item.config_template
  templateEditing.value = false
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

const dialogVisible = ref(false)
// id 为 0 表示新增
const form = reactive({
  id: 0,
  name: '',
  icon: '',
})

const _openAdd = () => {
  Object.assign(form, { id: 0, name: '', icon: '' })
  dialogVisible.value = true
}

const _openEdit = async (item: AiProvider) => {
  if (!(await _savePending())) return
  Object.assign(form, {
    id: item.id,
    name: item.name,
    icon: item.icon,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const name = form.name.trim()
  if (!name) {
    return ElMessage.warning('请输入供应商名称')
  }
  try {
    if (form.id) {
      await updateAiProvider(form.id, { name, icon: form.icon })
      dialogVisible.value = false
      await _load()
    } else {
      if (!(await _savePending())) return
      const id = await addAiProvider({ name, icon: form.icon })
      dialogVisible.value = false
      await _load(id)
    }
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _remove = async (item: AiProvider) => {
  if (!(await _savePending())) return
  try {
    await ElMessageBox.confirm(`确定删除供应商「${item.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  await removeAiProvider(item.id)
  await _load()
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
