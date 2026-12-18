<template>
  <div>
    <el-form inline class="search-form">
      <el-form-item label="任务名称">
        <el-input
          v-model="queryName"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="_search"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openAdd">新增任务</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="tasks" style="width: 100%">
      <el-table-column prop="name" label="任务名称" show-overflow-tooltip />
      <el-table-column prop="task_type_name" label="任务类型" width="160" />
      <el-table-column label="定时策略" width="260">
        <template #default="{ row }">
          <el-tooltip :content="row.cron_expression" placement="top">
            <span>{{ row.cron_description }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="配置状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
            {{ row.enabled ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '修改任务' : '新增任务'"
      width="640px"
      :close-on-click-modal="false"
    >
      <el-form label-width="110px" @submit.prevent>
        <el-form-item label="任务名称" required>
          <el-input v-model="form.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select
            v-model="form.task_type"
            placeholder="请选择任务类型"
            :disabled="!!form.id"
            style="width: 100%"
            @change="_onTypeChange"
          >
            <el-option
              v-for="item in taskTypes"
              :key="item.key"
              :label="item.name"
              :value="item.key"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="定时策略" required>
          <CronExpressionSelect v-model="form.cron_expression" @change="_onCronChange" />
        </el-form-item>
        <el-form-item label="配置状态">
          <el-switch v-model="form.enabled" active-text="启用" inactive-text="禁用" />
        </el-form-item>
        <component
          :is="configPanel"
          v-if="configPanel"
          ref="configPanelRef"
          v-model="form.config"
        />
        <el-form-item v-else label="任务配置">
          <span class="tip">请先选择任务类型</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="_openPreview">提示词预览</el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="_submit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="提示词预览" width="560px">
      <pre class="preview-content">{{ previewContent }}</pre>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addScheduledTask,
  removeScheduledTask,
  scheduledTaskList,
  scheduledTaskTypes,
  updateScheduledTask,
  type ScheduledTask,
  type TaskTypeOption,
} from '@/api/scheduled-task.api'
import type { CronExpression } from '@/api/cron-expression.api'
import { taskConfigPanels } from '@/utils/task-config-panels'
import CronExpressionSelect from '@/views/common/components/CronExpressionSelect.vue'

const tasks = ref<ScheduledTask[]>([])
const taskTypes = ref<TaskTypeOption[]>([])
const queryName = ref('')

const _load = async () => {
  tasks.value = await scheduledTaskList(queryName.value.trim() || undefined)
}

const _search = () => {
  _load()
}

const _reset = () => {
  queryName.value = ''
  _load()
}

onMounted(async () => {
  taskTypes.value = await scheduledTaskTypes()
  await _load()
})

const dialogVisible = ref(false)
const configPanelRef = ref<{
  validate?: () => boolean
  getPreview?: () => string
} | null>(null)
const previewVisible = ref(false)
const previewContent = ref('')
const form = reactive({
  id: 0,
  name: '',
  task_type: '',
  cron_expression: '',
  cron_description: '',
  config: {} as Record<string, unknown>,
  enabled: true,
})

const configPanel = computed(() => taskConfigPanels[form.task_type])

const _openAdd = () => {
  Object.assign(form, {
    id: 0,
    name: '',
    task_type: '',
    cron_expression: '',
    cron_description: '',
    config: {},
    enabled: true,
  })
  dialogVisible.value = true
}

const _openEdit = (row: ScheduledTask) => {
  Object.assign(form, {
    id: row.id,
    name: row.name,
    task_type: row.task_type,
    cron_expression: row.cron_expression,
    cron_description: row.cron_description,
    config: { ...row.config },
    enabled: row.enabled,
  })
  dialogVisible.value = true
}

const _onTypeChange = () => {
  form.config = {}
}

const _onCronChange = (item: CronExpression | null) => {
  form.cron_description = item?.description ?? ''
}

const _openPreview = () => {
  if (!configPanelRef.value?.getPreview) {
    return ElMessage.warning('请先选择任务类型')
  }
  const content = configPanelRef.value.getPreview()
  if (!content) {
    return ElMessage.warning('请先选择提示词')
  }
  previewContent.value = content
  previewVisible.value = true
}

const _submit = async () => {
  const name = form.name.trim()
  if (!name) {
    return ElMessage.warning('请输入任务名称')
  }
  if (!form.task_type) {
    return ElMessage.warning('请选择任务类型')
  }
  if (!form.cron_expression) {
    return ElMessage.warning('请选择定时策略')
  }
  if (configPanelRef.value && !configPanelRef.value.validate?.()) {
    return
  }
  const param = {
    name,
    task_type: form.task_type,
    cron_expression: form.cron_expression,
    cron_description: form.cron_description,
    config: form.config,
    enabled: form.enabled,
  }
  try {
    if (form.id) {
      await updateScheduledTask(form.id, param)
    } else {
      await addScheduledTask(param)
    }
    dialogVisible.value = false
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _remove = async (row: ScheduledTask) => {
  try {
    await ElMessageBox.confirm(`确定删除任务「${row.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  await removeScheduledTask(row.id)
  await _load()
}
</script>

<style scoped>
.search-form {
  margin-bottom: 12px;
}
.tip {
  color: #909399;
}
.preview-content {
  margin: 0;
  max-height: 360px;
  overflow: auto;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
