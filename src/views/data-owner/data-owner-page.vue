<template>
  <div>
    <el-button type="primary" class="add-btn" @click="_openAdd">新增数据归属</el-button>
    <el-button class="add-btn" @click="_refresh">刷新</el-button>
    <el-table :data="ownerList" style="width: 100%">
      <el-table-column prop="code" label="数据标签" />
      <el-table-column prop="name" label="数据标签名称" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '修改数据归属' : '新增数据归属'"
      width="400px"
    >
      <el-form label-width="110px" @submit.prevent>
        <el-form-item label="数据标签" required>
          <el-input v-model="form.code" placeholder="请输入英文标识" />
        </el-form-item>
        <el-form-item label="数据标签名称" required>
          <el-input v-model="form.name" placeholder="请输入中文名称" />
        </el-form-item>
        <el-form-item label="排序">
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
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addDataOwner,
  removeDataOwner,
  updateDataOwner,
  type DataOwner,
} from '@/api/data-owner.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'

const dataOwnerStore = useDataOwnerStore()
const ownerList = computed(() => dataOwnerStore.ownerList ?? [])

const _load = (force = false) => dataOwnerStore.loadOwnerList(force)

onMounted(() => _load())

const dialogVisible = ref(false)
// id 为 0 表示新增
const form = reactive({
  id: 0,
  code: '',
  name: '',
  sort: 0,
})

const _openAdd = () => {
  Object.assign(form, { id: 0, code: '', name: '', sort: 0 })
  dialogVisible.value = true
}

const _openEdit = (row: DataOwner) => {
  Object.assign(form, row)
  dialogVisible.value = true
}

const _refresh = async () => {
  await _load(true)
}

const handleSubmit = async () => {
  const code = form.code.trim()
  const name = form.name.trim()
  if (!code || !name) {
    return ElMessage.warning('请填写数据标签和数据标签名称')
  }
  const param = { code, name, sort: form.sort }
  if (form.id) {
    await updateDataOwner(form.id, param)
  } else {
    await addDataOwner(param)
  }
  dialogVisible.value = false
  // 数据变更后强制刷新缓存，其他页面的下拉和名称映射会同步更新
  await _load(true)
}

const _remove = async (row: DataOwner) => {
  try {
    await ElMessageBox.confirm(`确定删除数据归属「${row.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  await removeDataOwner(row.id)
  await _load(true)
}
</script>

<style scoped>
.add-btn {
  margin-bottom: 12px;
}
</style>
