<template>
  <div>
    <el-form inline class="search-form" @submit.prevent>
      <el-form-item label="数据标签名称">
        <el-input
          v-model="queryName"
          placeholder="请输入数据标签名称"
          clearable
          @keyup.enter="_search"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openAdd">新增数据归属</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="list" style="width: 100%">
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
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addDataOwner,
  dataOwnerList,
  removeDataOwner,
  updateDataOwner,
  type DataOwner,
} from '@/api/data-owner.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'

const dataOwnerStore = useDataOwnerStore()

const list = ref<DataOwner[]>([])
const queryName = ref('')

const _load = async () => {
  list.value = await dataOwnerList(queryName.value.trim() || undefined)
}

onMounted(() => {
  _load()
  dataOwnerStore.loadOwnerList()
})

const _search = () => {
  _load()
}

const _reset = () => {
  queryName.value = ''
  _load()
}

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
  await dataOwnerStore.loadOwnerList(true)
  await _load()
}

const _remove = async (row: DataOwner) => {
  try {
    await ElMessageBox.confirm(`确定删除数据归属「${row.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  await removeDataOwner(row.id)
  await dataOwnerStore.loadOwnerList(true)
  await _load()
}
</script>

<style scoped>
.search-form {
  margin-bottom: 12px;
}
</style>
