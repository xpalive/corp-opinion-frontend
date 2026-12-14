<template>
  <div>
    <el-button type="primary" class="add-btn" @click="_openAddTag">新增一级标签</el-button>
    <el-table :data="tagList" :row-key="rowKey" default-expand-all style="width: 100%">
      <el-table-column prop="name" label="标签名称" />
      <el-table-column label="数据归属">
        <template #default="{ row }">
          {{ getDictLabel(row.data_owner, ownerMap) }}
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="360">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_move(row, 'up')">上移</el-button>
          <el-button link type="primary" size="small" @click="_move(row, 'down')">下移</el-button>
          <el-button v-if="!isSub(row)" link type="primary" size="small" @click="_openAddSub(row)">
            新增二级标签
          </el-button>
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form label-width="80px" @submit.prevent>
        <el-form-item label="标签名称" required>
          <el-input v-model="form.name" placeholder="请输入标签名称" @keyup.enter="handleSubmit" />
        </el-form-item>
        <el-form-item label="数据归属" required>
          <StatusSelect v-model="form.data_owner" />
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
  addSubTag,
  addTag,
  moveTag,
  removeSubTag,
  removeTag,
  tagTree,
  updateSubTag,
  updateTag,
  type SubTag,
  type Tag,
} from '@/api/tag.api'
import StatusSelect from '@/views/common/components/StatusSelect.vue'
import { getDictLabel } from '@/utils/utils'
import { useDataOwnerStore } from '@/stores/data-owner.store'

const tagList = ref<Tag[]>([])

const dataOwnerStore = useDataOwnerStore()
const ownerMap = computed(() => dataOwnerStore.ownerMap)

const isSub = (row: Tag | SubTag): row is SubTag => 'tag_id' in row

// 一级标签和二级标签来自不同的表，主键会重复，用前缀区分树的节点标识
const rowKey = (row: Tag | SubTag) => `${isSub(row) ? 'sub' : 'tag'}-${row.id}`

const _load = async () => {
  tagList.value = await tagTree()
}

onMounted(() => {
  _load()
  dataOwnerStore.loadOwnerList()
})

const dialogVisible = ref(false)
// id 为 0 表示新增，否则为修改
const form = reactive({
  id: 0,
  tagId: 0,
  isSub: false,
  name: '',
  data_owner: '',
})

const dialogTitle = computed(() => `${form.id ? '修改' : '新增'}${form.isSub ? '小' : '大'}标签`)

const _openAddTag = () => {
  Object.assign(form, { id: 0, tagId: 0, isSub: false, name: '', data_owner: '' })
  dialogVisible.value = true
}

const _openAddSub = (row: Tag) => {
  // 新增二级标签默认继承所属一级标签的数据归属
  Object.assign(form, {
    id: 0,
    tagId: row.id,
    isSub: true,
    name: '',
    data_owner: row.data_owner,
  })
  dialogVisible.value = true
}

const _openEdit = (row: Tag | SubTag) => {
  Object.assign(form, {
    id: row.id,
    tagId: isSub(row) ? row.tag_id : 0,
    isSub: isSub(row),
    name: row.name,
    data_owner: row.data_owner,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const name = form.name.trim()
  if (!name) {
    return ElMessage.warning('请输入标签名称')
  }
  if (!form.data_owner) {
    return ElMessage.warning('请选择数据归属')
  }
  const param = { name, data_owner: form.data_owner }
  if (form.isSub) {
    if (form.id) {
      await updateSubTag(form.id, param)
    } else {
      await addSubTag({ tag_id: form.tagId, ...param })
    }
  } else if (form.id) {
    await updateTag(form.id, param)
  } else {
    await addTag(param)
  }
  dialogVisible.value = false
  _load()
}

const _move = async (row: Tag | SubTag, direction: 'up' | 'down') => {
  await moveTag({ kind: isSub(row) ? 'sub' : 'tag', id: row.id, direction })
  _load()
}

const _remove = async (row: Tag | SubTag) => {
  const tip = isSub(row)
    ? `确定删除二级标签「${row.name}」吗？`
    : `确定删除一级标签「${row.name}」及其下所有二级标签吗？`
  try {
    await ElMessageBox.confirm(tip, '提示', { type: 'warning' })
  } catch {
    return
  }
  if (isSub(row)) {
    await removeSubTag(row.id)
  } else {
    await removeTag(row.id)
  }
  _load()
}
</script>

<style scoped>
.add-btn {
  margin-bottom: 12px;
}
</style>
