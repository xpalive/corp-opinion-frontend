<template>
  <div class="main-header">
    <h1>企业舆情风险</h1>
    <el-dropdown trigger="click" @command="_onCommand">
      <div class="user-chip">
        <el-avatar :size="30" class="user-avatar">
          <el-icon><UserFilled /></el-icon>
        </el-avatar>
        <span class="user-name">{{ username }}</span>
        <el-icon class="user-arrow"><ArrowDown /></el-icon>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="logout">
            <el-icon><SwitchButton /></el-icon>
            退出登录
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowDown, SwitchButton, UserFilled } from '@element-plus/icons-vue'

const router = useRouter()
const username = ref(localStorage.getItem('username') ?? '')

const _onCommand = (command: string) => {
  if (command !== 'logout') return
  localStorage.removeItem('username')
  router.push('/login')
}
</script>

<style scoped>
.main-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}
h1 {
  margin: 0;
  color: #303133;
  font-size: 20px;
  line-height: 60px; /* 和 el-header 常用高度对齐 */
}
.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.user-chip:hover {
  background: #f5f7fa;
}
.user-avatar {
  background: linear-gradient(135deg, #53a8ff, #409eff);
  color: #fff;
}
.user-name {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}
.user-arrow {
  color: #909399;
  font-size: 12px;
}
</style>
