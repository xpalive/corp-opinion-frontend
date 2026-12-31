<template>
  <div>
    <el-form inline class="search-form" @submit.prevent>
      <el-form-item label="数据归属">
        <StatusSelect v-model="queryDataOwner" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_search">查询</el-button>
        <el-button @click="_reset">重置</el-button>
        <el-button @click="_openAdd">新增配置</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="list" style="width: 100%">
      <el-table-column prop="data_owner_name" label="数据归属" />
      <el-table-column prop="analyzer_name" label="AI筛选器" />
      <el-table-column label="提示词" min-width="300">
        <template #default="{ row }">
          <LongTextPopover v-if="row.analyzer_prompt" :content="row.analyzer_prompt">
            <span class="prompt-text">{{ row.analyzer_prompt }}</span>
          </LongTextPopover>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button link type="danger" size="small" @click="_remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '修改AI筛选器配置' : '新增AI筛选器配置'"
      width="560px"
    >
      <el-form label-width="90px" @submit.prevent>
        <el-form-item label="数据归属" required>
          <el-select v-model="form.data_owner" placeholder="请选择数据归属" style="width: 100%">
            <el-option
              v-for="owner in ownerList"
              :key="owner.code"
              :label="owner.name"
              :value="owner.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="筛选器" required>
          <el-select v-model="form.analyzer_key" placeholder="请选择筛选器" style="width: 100%">
            <el-option
              v-for="item in options"
              :key="item.key"
              :label="item.name"
              :value="item.key"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="提示词">
          <div v-if="selectedPrompt" class="prompt-preview">{{ selectedPrompt }}</div>
          <span v-else class="prompt-empty">请先选择筛选器</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="_submit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addDataOwnerPostAnalyzer,
  dataOwnerPostAnalyzerList,
  postAnalyzerOptions,
  removeDataOwnerPostAnalyzer,
  updateDataOwnerPostAnalyzer,
  type DataOwnerPostAnalyzer,
  type PostAnalyzerOption,
} from '@/api/post-analyzer.api'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import StatusSelect from '@/views/common/components/StatusSelect.vue'
import LongTextPopover from '@/views/common/components/LongTextPopover.vue'

const dataOwnerStore = useDataOwnerStore()
const ownerList = computed(() => dataOwnerStore.ownerList ?? [])

const list = ref<DataOwnerPostAnalyzer[]>([])
const options = ref<PostAnalyzerOption[]>([])
const queryDataOwner = ref<string | null>('')

const _load = async () => {
  list.value = await dataOwnerPostAnalyzerList(queryDataOwner.value || undefined)
}

const _search = () => {
  _load()
}

const _reset = () => {
  queryDataOwner.value = ''
  _load()
}

onMounted(async () => {
  await dataOwnerStore.loadOwnerList()
  options.value = await postAnalyzerOptions()
  await _load()
})

const dialogVisible = ref(false)
// id 为 0 表示新增
const form = reactive({
  id: 0,
  data_owner: '',
  analyzer_key: '',
})

const selectedPrompt = computed(
  () => options.value.find((item) => item.key === form.analyzer_key)?.prompt ?? '',
)

const _openAdd = () => {
  Object.assign(form, { id: 0, data_owner: '', analyzer_key: '' })
  dialogVisible.value = true
}

const _openEdit = (row: DataOwnerPostAnalyzer) => {
  Object.assign(form, {
    id: row.id,
    data_owner: row.data_owner,
    analyzer_key: row.analyzer_key,
  })
  dialogVisible.value = true
}

const _submit = async () => {
  if (!form.data_owner || !form.analyzer_key) {
    return ElMessage.warning('请选择数据归属和筛选器')
  }
  const param = { data_owner: form.data_owner, analyzer_key: form.analyzer_key }
  if (form.id) {
    await updateDataOwnerPostAnalyzer(form.id, param)
  } else {
    await addDataOwnerPostAnalyzer(param)
  }
  dialogVisible.value = false
  await _load()
}

const _remove = async (row: DataOwnerPostAnalyzer) => {
  try {
    await ElMessageBox.confirm(
      `确定删除「${row.data_owner_name}」的AI筛选器配置吗？`,
      '提示',
      { type: 'warning' },
    )
  } catch {
    return
  }
  await removeDataOwnerPostAnalyzer(row.id)
  await _load()
}
</script>

<style scoped>
.search-form {
  margin-bottom: 12px;
}
.prompt-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.prompt-text:hover {
  color: #409eff;
}
.prompt-preview {
  max-height: 240px;
  overflow: auto;
  padding: 10px 12px;
  background: #f4f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 6px;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
}
.prompt-empty {
  color: #909399;
  font-size: 13px;
}
</style>
