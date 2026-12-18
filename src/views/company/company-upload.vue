<template>
  <el-dialog
    v-model="visible"
    title="上传企业文件"
    width="500px"
    @close="resetForm"
    :close-on-click-modal="false"
  >
    <el-form ref="uploadFormRef" :model="uploadBody" :rules="rules" label-width="90px">
      <el-form-item label="数据归属" prop="data_owner">
        <BizTypeSelect v-model="uploadBody.data_owner" />
      </el-form-item>

      <el-form-item label="文件">
        <el-upload
          v-model:file-list="fileList"
          action=""
          drag
          :auto-upload="false"
          accept=".xlsx,.xls"
          ref="uploadRef"
        >
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="text">将文件拖到此处，或点击上传</div>
          <template #tip>
            <div class="el-upload__tip">仅支持 xlsx</div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>

    <el-progress v-if="uploading" :percentage="uploadPercent" />

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="uploading" @click="handleSubmit">确定上传</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import BizTypeSelect from '@/views/common/components/StatusSelect.vue'
import { ElMessage, type FormRules, type UploadFile } from 'element-plus'
import { companyUpload } from '@/api/company.api'

const props = defineProps<{
  modelValue?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  success: []
}>()

const visible = computed({
  get() {
    return !!props.modelValue
  },
  set(val: boolean) {
    emit('update:modelValue', val)
  },
})

const uploadFormRef = ref()
const uploadRef = ref()
const uploading = ref(false)
const uploadPercent = ref(0)

const rules: FormRules = {
  data_owner: [{ required: true, message: '请选择数据归属', trigger: 'change' }],
}

const uploadBody = ref({
  data_owner: null as string | null,
})
const fileList = ref<UploadFile[]>([])

const doUpload = async (file: File, dataOwner: string) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('data_owner', dataOwner)
  return companyUpload(formData, (percent) => {
    uploadPercent.value = percent
  })
}

const handleSubmit = async () => {
  if (!fileList.value.length) {
    return ElMessage.warning('请选择文件')
  }
  if (!uploadBody.value.data_owner) {
    return ElMessage.warning('请选择数据归属')
  }
  const item = fileList.value[0]
  if (!item || !item.raw) {
    return ElMessage.warning('文件读取异常')
  }

  const rawFile = item.raw

  if (!(rawFile instanceof File)) {
    return ElMessage.warning('文件读取异常')
  }

  uploading.value = true
  uploadPercent.value = 0
  try {
    await doUpload(rawFile, uploadBody.value.data_owner!)
    uploadPercent.value = 100
    ElMessage.success('上传成功')
    emit('success')
    visible.value = false
  } catch (err) {
    console.error(err)
    ElMessage.error((err as Error).message || '上传失败')
  } finally {
    uploading.value = false
  }
}

const resetForm = () => {
  uploadBody.value.data_owner = null
  fileList.value = []
  uploadPercent.value = 0
}
</script>
