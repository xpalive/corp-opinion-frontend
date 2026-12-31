<template>
  <div v-if="loading">加载中...</div>
  <div v-else-if="errorMsg" class="text-red">{{ errorMsg }}</div>
  <div v-else>
    <el-form :model="queryBody" inline class="search-form">
      <el-form-item label="企业名称">
        <el-input v-model="queryBody.company_name" placeholder="请输入" clearable />
      </el-form-item>
      <el-form-item label="数据归属">
        <StatusSelect v-model="queryBody.data_owner"></StatusSelect>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="_companyPaginated">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
        <el-button @click="_openUpload">上传</el-button>
        <el-button @click="_download">下载</el-button>
        <el-button @click="_download_tpl">下载模版</el-button>
        <el-button @click="_openAdd">新增</el-button>
        <el-button type="danger" :disabled="!selectedRows.length" @click="_batchRemove">
          批量删除
        </el-button>
        <el-popover placement="bottom-end" :width="200" trigger="click">
          <template #reference>
            <el-button class="column-btn">列设置</el-button>
          </template>
          <el-checkbox-group v-model="visibleColumns" class="column-options">
            <el-checkbox v-for="col in columnOptions" :key="col.key" :value="col.key">
              {{ col.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-popover>
      </el-form-item>
    </el-form>
    <el-table
      :data="pageData?.items"
      row-key="id"
      style="width: 100%"
      @selection-change="_onSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column
        v-if="visibleColumns.includes('company_name')"
        fixed
        prop="company_name"
        label="企业名称"
        min-width="220"
      />
      <el-table-column
        v-if="visibleColumns.includes('company_credit_code')"
        prop="company_credit_code"
        label="统一信用代码"
        min-width="160"
      />
      <el-table-column
        v-if="visibleColumns.includes('priority')"
        prop="priority"
        label="优先级"
        min-width="90"
      />
      <el-table-column
        v-if="visibleColumns.includes('data_owner')"
        label="数据归属"
        min-width="120"
      >
        <template #default="{ row }">
          {{ getDictLabel(row.data_owner, ownerMap) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('import_time')"
        label="导入时间"
        min-width="170"
      >
        <template #default="{ row }">{{ formatTime(row.import_time) }}</template>
      </el-table-column>
      <el-table-column
        v-if="visibleColumns.includes('update_time')"
        label="更新时间"
        min-width="170"
      >
        <template #default="{ row }">{{ formatTime(row.update_time) }}</template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" min-width="230">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_openEdit(row)">修改</el-button>
          <el-button
            link
            type="primary"
            size="small"
            :loading="updatingIds.includes(row.id)"
            :disabled="updatingIds.includes(row.id)"
            @click="_updateName(row)"
          >
            更新名称
          </el-button>
          <el-button link type="danger" size="small" @click="_handleRemove(row)">删除</el-button>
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
  </div>
  <!-- 上传弹窗组件 -->
  <CompanyUploadDialog v-model="uploadOpen" @success="_onUploadSuccess" />

  <el-dialog
    v-model="dialogVisible"
    :title="form.id ? '修改企业' : '新增企业'"
    width="520px"
    :close-on-click-modal="false"
  >
    <el-form label-width="130px" @submit.prevent>
      <el-form-item label="企业名称" required>
        <el-input v-model="form.company_name" placeholder="请输入企业名称" />
      </el-form-item>
      <el-form-item label="统信代码" required>
        <el-input v-model="form.company_credit_code" placeholder="请输入统信代码" />
      </el-form-item>
      <el-form-item label="优先级" required>
        <el-input-number v-model="form.priority" :min="0" />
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
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addCompany,
  batchDeleteCompany,
  companyDownload,
  companyPaginated,
  companyUpdateName,
  removeById,
  updateCompany,
  type Company,
  type CompanyQueryParam,
} from '@/api/company.api'
import { type PageData, type PageQuery } from '@/types/common.type'
import { PAGE_SIZES, LAYOUT } from '@/utils/common.const'
import StatusSelect from '@/views/common/components/StatusSelect.vue'
import { getDictLabel } from '@/utils/utils'
import { useDataOwnerStore } from '@/stores/data-owner.store'
import CompanyUploadDialog from '@/views/company/company-upload.vue'

const pageData = ref<PageData<Company>>()

const formatTime = (value: string) => (value ? new Date(value).toLocaleString('zh-CN', { hour12: false }) : '')

const COLUMN_OPTIONS = [
  { key: 'company_name', label: '企业名称' },
  { key: 'company_credit_code', label: '统一信用代码' },
  { key: 'priority', label: '优先级' },
  { key: 'data_owner', label: '数据归属' },
  { key: 'import_time', label: '导入时间' },
  { key: 'update_time', label: '更新时间' },
]
const COLUMN_STORAGE_KEY = 'company-columns'
const ALL_COLUMN_KEYS = COLUMN_OPTIONS.map((col) => col.key)
const DEFAULT_COLUMN_KEYS = ['company_name', 'company_credit_code', 'priority', 'data_owner']

const columnOptions = COLUMN_OPTIONS
const savedColumns = (() => {
  try {
    const value = JSON.parse(localStorage.getItem(COLUMN_STORAGE_KEY) ?? 'null')
    return Array.isArray(value)
      ? value.filter((key) => ALL_COLUMN_KEYS.includes(key))
      : null
  } catch {
    return null
  }
})()
const visibleColumns = ref<string[]>(savedColumns ?? DEFAULT_COLUMN_KEYS)
watch(visibleColumns, (value) => {
  localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(value))
})

const loading = ref(false)
const errorMsg = ref('')

const uploadOpen = ref(false)
const updatingIds = ref<number[]>([])

const _updateName = async (row: Company) => {
  if (updatingIds.value.includes(row.id)) return
  updatingIds.value = [...updatingIds.value, row.id]
  try {
    const res = await companyUpdateName(row.id)
    if (res.updated) {
      ElMessage.success(res.message)
      _companyPaginated()
    } else {
      ElMessage.warning(res.message)
    }
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    updatingIds.value = updatingIds.value.filter((id) => id !== row.id)
  }
}

const dataOwnerStore = useDataOwnerStore()
const ownerMap = computed(() => dataOwnerStore.ownerMap)

const defQuery = {
  company_name: '',
  status: '',
  cache_at_start: null,
  cache_at_end: null,
  data_owner: 'zzycnjc',
}
// 搜索条件
const queryBody = ref<CompanyQueryParam>(defQuery)

const pageQuery = ref<PageQuery>({
  page: 1,
  size: 10,
})

onMounted(() => {
  _companyPaginated()
  dataOwnerStore.loadOwnerList()
})

const handleSizeChange = (val: number) => {
  pageQuery.value.size = val
  _companyPaginated()
}
const handleCurrentChange = (val: number) => {
  pageQuery.value.page = val
  _companyPaginated()
}

const _companyPaginated = async () => {
  pageData.value = await companyPaginated(queryBody.value, pageQuery.value)
}
// 重置搜索
const resetQuery = () => {
  queryBody.value = defQuery
  pageQuery.value.page = 1
  _companyPaginated()
}

const _openUpload = () => {
  uploadOpen.value = true
}
// 上传成功回调：刷新列表
const _onUploadSuccess = () => {
  // 这里调用你自己的列表刷新方法
  _companyPaginated()
}
const _download = () => {
  const formData = new FormData()
  formData.append('data_owner', queryBody.value.data_owner!)
  formData.append('tpl', 'false')
  companyDownload(formData)
}
const _download_tpl = () => {
  const formData = new FormData()
  formData.append('data_owner', queryBody.value.data_owner!)
  formData.append('tpl', 'true')
  companyDownload(formData)
}
const selectedRows = ref<Company[]>([])

const _onSelectionChange = (rows: Company[]) => {
  selectedRows.value = rows
}

const _batchRemove = async () => {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedRows.value.length} 家企业吗？`, '提示', {
      type: 'warning',
    })
  } catch {
    return
  }
  await batchDeleteCompany(selectedRows.value.map((row) => row.id))
  selectedRows.value = []
  _companyPaginated()
}

const _handleRemove = async (row: Company) => {
  try {
    await ElMessageBox.confirm(`确定删除企业「${row.company_name}」吗？`, '提示', {
      type: 'warning',
    })
  } catch {
    return
  }
  await removeById(row)
  _companyPaginated()
}

const dialogVisible = ref(false)
const form = reactive({
  id: 0,
  company_name: '',
  company_credit_code: '',
  priority: 0,
  data_owner: '',
})

const _openAdd = () => {
  Object.assign(form, {
    id: 0,
    company_name: '',
    company_credit_code: '',
    priority: 0,
    data_owner: '',
  })
  dialogVisible.value = true
}

const _openEdit = (row: Company) => {
  Object.assign(form, {
    id: row.id,
    company_name: row.company_name,
    company_credit_code: row.company_credit_code,
    priority: row.priority,
    data_owner: row.data_owner,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const companyName = (form.company_name || '').trim()
  const creditCode = (form.company_credit_code || '').trim()
  const dataOwner = (form.data_owner || '').trim()
  if (!companyName) {
    return ElMessage.warning('请输入企业名称')
  }
  if (!creditCode) {
    return ElMessage.warning('请输入统信代码')
  }
  if (form.priority === null || form.priority === undefined || Number.isNaN(form.priority)) {
    return ElMessage.warning('请输入优先级')
  }
  if (!dataOwner) {
    return ElMessage.warning('请选择数据归属')
  }
  const param = {
    company_name: companyName,
    company_credit_code: creditCode,
    priority: form.priority,
    data_owner: dataOwner,
  }
  try {
    if (form.id) {
      await updateCompany(form.id, param)
    } else {
      await addCompany(param)
    }
    dialogVisible.value = false
    _companyPaginated()
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>
<style scoped>
.column-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
