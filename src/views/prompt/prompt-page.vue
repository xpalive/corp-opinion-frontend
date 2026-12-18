<template>
  <div>
    <el-button type="primary" class="add-btn" @click="_openAdd">新增提示词</el-button>
    <el-table :data="pageData?.items" style="width: 100%">
      <el-table-column prop="name" label="提示词名称" width="280" show-overflow-tooltip />
      <el-table-column prop="prompt_type" label="提示词类型" width="140" />
      <el-table-column label="数据归属" width="160">
        <template #default="{ row }">
          {{ row.data_owner ? getDictLabel(row.data_owner, ownerMap) : '默认' }}
        </template>
      </el-table-column>
      <el-table-column label="提示词内容">
        <template #default="{ row }">
          <el-popover
            placement="top-start"
            :width="560"
            trigger="hover"
            popper-class="prompt-content-popover"
          >
            <template #reference>
              <span class="content-text">{{ row.content }}</span>
            </template>
            <pre class="prompt-content-full">{{ row.content }}</pre>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_move(row, 'up')">上移</el-button>
          <el-button link type="primary" size="small" @click="_move(row, 'down')">下移</el-button>
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="pageQuery.page"
      v-model:page-size="pageQuery.size"
      :page-sizes="PAGE_SIZES"
      :background="true"
      :layout="LAYOUT"
      :total="Number(pageData?.total ?? 0)"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <el-dialog v-model="dialogVisible" :title="form.id ? '修改提示词' : '新增提示词'" width="640px">
      <el-form label-width="100px" @submit.prevent>
        <el-form-item label="提示词名称" required>
          <el-input v-model="form.name" placeholder="请输入提示词名称" />
        </el-form-item>
        <el-form-item label="提示词类型" required>
          <el-select v-model="form.prompt_type" placeholder="请选择提示词类型" style="width: 200px">
            <el-option
              v-for="item in PROMPT_TYPE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="数据归属">
          <StatusSelect v-model="form.data_owner" />
        </el-form-item>
        <el-form-item label="提示词内容" required>
          <el-input v-model="form.content" type="textarea" :rows="10" :placeholder="tipText" />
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
  addPrompt,
  movePrompt,
  promptPaginated,
  removePrompt,
  updatePrompt,
  type Prompt,
} from '@/api/prompt.api'
import { type PageData, type PageQuery } from '@/types/common.type'
import { PAGE_SIZES, LAYOUT } from '@/utils/common.const'
import StatusSelect from '@/views/common/components/StatusSelect.vue'
import { getDictLabel } from '@/utils/utils'
import { useDataOwnerStore } from '@/stores/data-owner.store'

const PROMPT_TYPE_OPTIONS = [
  { label: '系统提示词', value: '系统提示词' },
  { label: '用户提示词', value: '用户提示词' },
]

const tipText =
  '请输入提示词内容，用 $内容$ 标注需要替换的词\n示例：\n你是一个舆情搜索助手，根据 $企业名称$ 搜索舆情信息。'

const dataOwnerStore = useDataOwnerStore()
const ownerMap = computed(() => dataOwnerStore.ownerMap)

const pageData = ref<PageData<Prompt>>()
const pageQuery = ref<PageQuery>({
  page: 1,
  size: 10,
})

const _load = async () => {
  pageData.value = await promptPaginated(pageQuery.value)
}

onMounted(() => {
  _load()
  dataOwnerStore.loadOwnerList()
})

const handleSizeChange = (val: number) => {
  pageQuery.value.size = val
  _load()
}
const handleCurrentChange = (val: number) => {
  pageQuery.value.page = val
  _load()
}

const dialogVisible = ref(false)
// id 为 0 表示新增
const form = reactive({
  id: 0,
  name: '',
  prompt_type: '用户提示词',
  data_owner: null as string | null,
  content: '',
})

const _openAdd = () => {
  Object.assign(form, {
    id: 0,
    name: '',
    prompt_type: '用户提示词',
    data_owner: null,
    content: '',
  })
  dialogVisible.value = true
}

const _openEdit = (row: Prompt) => {
  Object.assign(form, {
    id: row.id,
    name: row.name,
    prompt_type: row.prompt_type,
    data_owner: row.data_owner,
    content: row.content,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const name = form.name.trim()
  const content = form.content.trim()
  if (!name) {
    return ElMessage.warning('请输入提示词名称')
  }
  if (!form.prompt_type) {
    return ElMessage.warning('请选择提示词类型')
  }
  if (!content) {
    return ElMessage.warning('请输入提示词内容')
  }
  const param = {
    name,
    content,
    prompt_type: form.prompt_type,
    data_owner: form.data_owner || null,
  }
  if (form.id) {
    await updatePrompt(form.id, param)
  } else {
    await addPrompt(param)
    pageQuery.value.page = 1
  }
  dialogVisible.value = false
  await _load()
}

const _move = async (row: Prompt, direction: 'up' | 'down') => {
  await movePrompt({ id: row.id, direction })
  await _load()
}

const _remove = async (row: Prompt) => {
  try {
    await ElMessageBox.confirm(`确定删除提示词「${row.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  await removePrompt(row.id)
  await _load()
}
</script>

<style scoped>
.add-btn {
  margin-bottom: 12px;
}
.content-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.content-text:hover {
  color: #409eff;
}
</style>

<style>
.el-popover.prompt-content-popover.el-popper {
  background: #f4f9ff;
  border-color: #b3d8ff;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
}
.prompt-content-popover.el-popper .el-popper__arrow::before {
  background: #f4f9ff;
  border-color: #b3d8ff;
}
.prompt-content-popover .prompt-content-full {
  margin: 0;
  max-height: 360px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
}
</style>
