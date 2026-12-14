<template>
  <div v-if="loading">加载中...</div>
  <div v-else-if="errorMsg" class="text-red">{{ errorMsg }}</div>
  <div v-else>
    <el-form :model="queryBody" inline class="search-form">
      <el-form-item label="企业名称">
        <el-input v-model="queryBody.company_name" placeholder="请输入" />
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
      </el-form-item>
    </el-form>
    <el-table :data="pageData?.items" style="width: 100%">
      <el-table-column fixed prop="company_name" label="企业名称" flex="5" />
      <el-table-column prop="company_credit_code" label="统一社会信用代码" flex="3" />
      <el-table-column prop="priority" label="优先级" flex="1" />
      <el-table-column label="数据归属" flex="1">
        <template #default="{ row }">
          {{ getDictLabel(row.data_owner, ownerMap) }}
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="Operations" min-width="120">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="_handleRemove(row)">
            Remove
          </el-button>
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
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  companyDownload,
  companyPaginated,
  removeById,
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
const loading = ref(false)
const errorMsg = ref('')

const uploadOpen = ref(false)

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
const _handleRemove = async (row: Company) => {
  await removeById(row)
  _companyPaginated()
}
</script>
<style scoped></style>
