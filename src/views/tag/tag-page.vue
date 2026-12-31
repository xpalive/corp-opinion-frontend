<template>
  <div>
    <el-form inline class="search-form" @submit.prevent>
      <el-form-item label="标签分类">
        <el-select
          v-model="queryCategory"
          placeholder="请选择标签分类"
          clearable
          filterable
          style="width: 220px"
          @keyup.enter="_search"
        >
          <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openAddTag">新增一级标签</el-button>
        <el-button @click="_openUpload">导入</el-button>
        <el-button @click="_downloadTemplate">下载模版</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="tagList" :row-key="rowKey" default-expand-all style="width: 100%">
      <el-table-column prop="name" label="标签名称" />
      <el-table-column label="标签分类">
        <template #default="{ row }">
          {{ row.data_category }}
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
        <el-form-item v-if="form.isSub && !form.id" label="一级标签">
          <el-input :model-value="form.parentName" disabled />
        </el-form-item>
        <el-form-item label="标签名称" required>
          <el-input v-model="form.name" placeholder="请输入标签名称" @keyup.enter="handleSubmit" />
        </el-form-item>
        <el-form-item label="标签分类" required>
          <el-autocomplete
            v-model="form.data_category"
            :fetch-suggestions="_queryCategories"
            placeholder="请输入标签分类"
            clearable
            :disabled="form.isSub"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="uploadVisible" title="导入标签" width="500px" :close-on-click-modal="false">
      <el-upload
        v-model:file-list="uploadFileList"
        action=""
        drag
        :auto-upload="false"
        accept=".xlsx"
      >
        <el-icon class="upload-icon"><UploadFilled /></el-icon>
        <div class="text">将文件拖到此处，或点击上传</div>
        <template #tip>
          <div class="el-upload__tip">
            仅支持 xlsx，表头需包含：标签分类、一级标签、二级标签；按 标签分类、一级标签、二级标签
            去重导入
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="_submitUpload">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus'
import {
  addSubTag,
  addTag,
  moveTag,
  removeSubTag,
  removeTag,
  tagCategories,
  tagTemplateDownload,
  tagTree,
  tagUpload,
  updateSubTag,
  updateTag,
  type SubTag,
  type Tag,
} from '@/api/tag.api'

const tagList = ref<Tag[]>([])
const categories = ref<string[]>([])
const queryCategory = ref('')

const isSub = (row: Tag | SubTag): row is SubTag => 'tag_id' in row

// 一级标签和二级标签来自不同的表，主键会重复，用前缀区分树的节点标识
const rowKey = (row: Tag | SubTag) => `${isSub(row) ? 'sub' : 'tag'}-${row.id}`

const _load = async () => {
  const keyword = (queryCategory.value || '').trim()
  tagList.value = await tagTree(keyword || undefined)
}

const _search = () => {
  _load()
}

const _reset = () => {
  queryCategory.value = ''
  _load()
}

const _loadCategories = async () => {
  categories.value = await tagCategories()
}

onMounted(() => {
  _load()
  _loadCategories()
})

const _queryCategories = (query: string, cb: (items: { value: string }[]) => void) => {
  const keyword = query.trim()
  cb(categories.value.filter((item) => item.includes(keyword)).map((value) => ({ value })))
}

const dialogVisible = ref(false)
// id 为 0 表示新增，否则为修改
const form = reactive({
  id: 0,
  tagId: 0,
  isSub: false,
  parentName: '',
  name: '',
  data_category: '',
})

const dialogTitle = computed(
  () => `${form.id ? '修改' : '新增'}${form.isSub ? '二级' : '一级'}标签`,
)

const _openAddTag = () => {
  Object.assign(form, {
    id: 0,
    tagId: 0,
    isSub: false,
    parentName: '',
    name: '',
    data_category: '',
  })
  dialogVisible.value = true
}

const uploadVisible = ref(false)
const uploading = ref(false)
const uploadFileList = ref<UploadFile[]>([])

const _openUpload = () => {
  uploadFileList.value = []
  uploadVisible.value = true
}

const _downloadTemplate = () => {
  tagTemplateDownload()
}

const _submitUpload = async () => {
  const item = uploadFileList.value[0]
  if (!item?.raw) {
    return ElMessage.warning('请选择文件')
  }
  const rawFile = item.raw
  if (!(rawFile instanceof File)) {
    return ElMessage.warning('文件读取异常')
  }
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', rawFile)
    const count = await tagUpload(formData)
    ElMessage.success(`导入成功，新增 ${count} 条标签数据`)
    uploadVisible.value = false
    await _load()
    await _loadCategories()
  } catch (e) {
    ElMessage.error((e as Error).message || '导入失败')
  } finally {
    uploading.value = false
  }
}

const _openAddSub = (row: Tag) => {
  // 新增二级标签默认继承所属一级标签的标签分类
  Object.assign(form, {
    id: 0,
    tagId: row.id,
    isSub: true,
    parentName: row.name,
    name: '',
    data_category: row.data_category,
  })
  dialogVisible.value = true
}

const _openEdit = (row: Tag | SubTag) => {
  Object.assign(form, {
    id: row.id,
    tagId: isSub(row) ? row.tag_id : 0,
    isSub: isSub(row),
    parentName: '',
    name: row.name,
    data_category: row.data_category,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const name = form.name.trim()
  const dataCategory = form.data_category.trim()
  if (!name) {
    return ElMessage.warning('请输入标签名称')
  }
  if (!dataCategory) {
    return ElMessage.warning('请输入标签分类')
  }
  const param = { name, data_category: dataCategory }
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
  _loadCategories()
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
  _loadCategories()
}
</script>

<style scoped>
.search-form {
  margin-bottom: 12px;
}
.upload-icon {
  font-size: 40px;
  color: #909399;
}
.text {
  color: #606266;
}
</style>
