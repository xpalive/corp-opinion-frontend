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
      <el-table-column label="运行状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.runtime_status === 'stopped' ? 'info' : 'success'" size="small">
            {{ row.runtime_status === 'stopped' ? '已停止' : '已启动' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="430">
        <template #default="{ row }">
          <el-button
            v-if="row.runtime_status === 'stopped'"
            link
            type="primary"
            size="small"
            :disabled="!row.enabled"
            @click="_start(row)"
          >
            启动
          </el-button>
          <el-button v-else link type="warning" size="small" @click="_stop(row)">停止</el-button>
          <el-button
            link
            type="primary"
            size="small"
            :disabled="row.runtime_status === 'running'"
            @click="_runNow(row)"
          >
            立即执行
          </el-button>
          <el-button link type="danger" size="small" @click="_interrupt(row)">中断执行</el-button>
          <el-button link type="primary" size="small" @click="_openRuntime(row)">
            查看日志
          </el-button>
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
        <el-button v-if="canPreview" @click="_openPreview">提示词预览</el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="_submit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="提示词预览" width="560px">
      <pre class="preview-content">{{ previewContent }}</pre>
    </el-dialog>

    <el-drawer
      v-model="runtimeVisible"
      :title="`运行日志 - ${runtimeTaskName}`"
      size="720px"
      @closed="_stopPolling"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="运行状态">
          <el-tag :type="runtimeStatusType(runtime.status)" size="small">
            {{ runtimeStatusLabel(runtime.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="runtime.status === 'waiting'" label="下次执行时间">
          {{ runtime.next_run_time || '-' }}
        </el-descriptions-item>
        <template v-if="runtime.status === 'running'">
          <el-descriptions-item label="执行进度">
            {{ runtime.current_index }} / {{ runtime.total }}
          </el-descriptions-item>
          <el-descriptions-item label="当前企业">
            {{ runtime.current_company || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="大模型名称">
            {{ runtime.model_name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="当前企业开始时间">
            {{ runtime.current_start_time || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="当前提示词">
            <pre class="log-prompt">{{ runtime.prompt }}</pre>
          </el-descriptions-item>
        </template>
        <el-descriptions-item v-if="runtime.skipped_at" label="最近跳过触发">
          {{ runtime.skipped_at }}（上一轮未结束，已跳过）
        </el-descriptions-item>
      </el-descriptions>

      <template v-if="runtime.round_start_time">
        <div class="section-title">本轮汇总</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="开始时间">
            {{ runtime.round_start_time }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间">
            {{ runtime.round_end_time || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="成功数量">{{ runtime.success_count }}</el-descriptions-item>
          <el-descriptions-item label="失败数量">{{ runtime.fail_count }}</el-descriptions-item>
          <el-descriptions-item v-if="runtime.error" label="错误信息">
            {{ runtime.error }}
          </el-descriptions-item>
        </el-descriptions>
        <el-table
          v-if="runtime.failed_companies.length"
          :data="runtime.failed_companies"
          size="small"
          class="failed-table"
        >
          <el-table-column prop="company_name" label="失败企业" width="180" />
          <el-table-column prop="reason" label="失败原因" show-overflow-tooltip />
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addScheduledTask,
  removeScheduledTask,
  runScheduledTaskNow,
  scheduledTaskList,
  scheduledTaskRuntime,
  scheduledTaskTypes,
  startScheduledTask,
  stopScheduledTask,
  interruptScheduledTask,
  updateScheduledTask,
  type ScheduledTask,
  type TaskRuntime,
  type TaskTypeOption,
} from '@/api/scheduled-task.api'
import type { CronExpression } from '@/api/cron-expression.api'
import { taskConfigPanels, taskConfigPreviewTypes } from '@/utils/task-config-panels'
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

onUnmounted(() => {
  _stopPolling()
})

const runtimeStatusLabel = (status: ScheduledTask['runtime_status']) =>
  ({ running: '运行中', waiting: '等待运行中', stopped: '已停止' })[status] ?? status

const runtimeStatusType = (status: ScheduledTask['runtime_status']) =>
  ({ running: 'warning', waiting: 'success', stopped: 'info' })[status] ?? 'info'

const _start = async (row: ScheduledTask) => {
  try {
    await startScheduledTask(row.id)
    ElMessage.success('已启动')
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _stop = async (row: ScheduledTask) => {
  try {
    await stopScheduledTask(row.id)
    ElMessage.success('已停止')
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _runNow = async (row: ScheduledTask) => {
  try {
    await runScheduledTaskNow(row.id)
    ElMessage.success('已触发执行')
    await _load()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

const _interrupt = async (row: ScheduledTask) => {
  try {
    await interruptScheduledTask(row.id)
    ElMessage.success('已发送中断信号，任务正在协同中断中')
    await _load()
  } catch (e) {
    ElMessage.warning((e as Error).message)
  }
}

const emptyRuntime = (taskId = 0): TaskRuntime => ({
  task_id: taskId,
  status: 'stopped',
  next_run_time: null,
  total: 0,
  current_index: 0,
  current_company: '',
  model_name: '',
  prompt: '',
  current_start_time: null,
  round_start_time: null,
  round_end_time: null,
  success_count: 0,
  fail_count: 0,
  failed_companies: [],
  skipped_at: null,
  error: null,
})

const runtimeVisible = ref(false)
const runtimeTaskId = ref(0)
const runtimeTaskName = ref('')
const runtime = ref<TaskRuntime>(emptyRuntime())
let runtimeTimer: number | undefined

const _loadRuntime = async () => {
  if (!runtimeTaskId.value) return
  runtime.value = await scheduledTaskRuntime(runtimeTaskId.value)
}

const _openRuntime = async (row: ScheduledTask) => {
  _stopPolling()
  runtimeTaskId.value = row.id
  runtimeTaskName.value = row.name
  runtime.value = emptyRuntime(row.id)
  runtimeVisible.value = true
  await _loadRuntime()
  runtimeTimer = window.setInterval(_loadRuntime, 2000)
}

const _stopPolling = () => {
  if (runtimeTimer) {
    clearInterval(runtimeTimer)
    runtimeTimer = undefined
  }
}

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
const canPreview = computed(() => taskConfigPreviewTypes.has(form.task_type))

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
.section-title {
  margin: 16px 0 8px;
  font-weight: 600;
  color: #303133;
}
.log-prompt {
  margin: 0;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}
.failed-table {
  margin-top: 12px;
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
