<template>
  <div>
    <el-form inline class="search-form" @submit.prevent>
      <el-form-item label="表达式说明">
        <el-input
          v-model="queryDescription"
          placeholder="请输入表达式说明"
          clearable
          @keyup.enter="_search"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openAdd">新增Cron表达式</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="list" style="width: 100%">
      <el-table-column prop="expression" label="Cron表达式" width="220" show-overflow-tooltip />
      <el-table-column prop="description" label="表达式说明" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_move(row, 'up')">上移</el-button>
          <el-button link type="primary" size="small" @click="_move(row, 'down')">下移</el-button>
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '修改Cron表达式' : '新增Cron表达式'"
      width="520px"
    >
      <el-form label-width="100px" @submit.prevent>
        <el-form-item label="Cron表达式" required>
          <el-input v-model="form.expression" placeholder="请输入Cron表达式" />
        </el-form-item>
        <el-form-item label="表达式说明" required>
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入表达式说明"
          />
        </el-form-item>
        <el-form-item label="排序" required>
          <el-input-number v-model="form.sort" :min="0" />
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
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addCronExpression,
  cronExpressionList,
  moveCronExpression,
  removeCronExpression,
  updateCronExpression,
  type CronExpression,
} from '@/api/cron-expression.api'

const list = ref<CronExpression[]>([])
const queryDescription = ref('')

const _load = async () => {
  list.value = await cronExpressionList(queryDescription.value.trim() || undefined)
}

onMounted(() => {
  _load()
})

const _search = () => {
  _load()
}

const _reset = () => {
  queryDescription.value = ''
  _load()
}

const dialogVisible = ref(false)
const form = reactive({
  id: 0,
  expression: '',
  description: '',
  sort: 0,
})

const _openAdd = () => {
  const maxSort = list.value.reduce((max, item) => Math.max(max, item.sort), -1)
  Object.assign(form, { id: 0, expression: '', description: '', sort: maxSort + 1 })
  dialogVisible.value = true
}

const _openEdit = (row: CronExpression) => {
  Object.assign(form, {
    id: row.id,
    expression: row.expression,
    description: row.description,
    sort: row.sort,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const expression = form.expression.trim()
  const description = form.description.trim()
  if (!expression) {
    return ElMessage.warning('请输入Cron表达式')
  }
  if (!description) {
    return ElMessage.warning('请输入表达式说明')
  }
  if (form.sort === null || form.sort === undefined || Number.isNaN(form.sort)) {
    return ElMessage.warning('请输入排序')
  }
  const param = { expression, description, sort: form.sort }
  if (form.id) {
    await updateCronExpression(form.id, param)
  } else {
    await addCronExpression(param)
  }
  dialogVisible.value = false
  await _load()
}

const _move = async (row: CronExpression, direction: 'up' | 'down') => {
  await moveCronExpression({ id: row.id, direction })
  await _load()
}

const _remove = async (row: CronExpression) => {
  try {
    await ElMessageBox.confirm(`确定删除Cron表达式「${row.description}」吗？`, '提示', {
      type: 'warning',
    })
  } catch {
    return
  }
  await removeCronExpression(row.id)
  await _load()
}
</script>

<style scoped>
.search-form {
  margin-bottom: 12px;
}
</style>
