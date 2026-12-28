<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-brand">
        <div class="brand-icon">
          <el-icon :size="26"><Search /></el-icon>
        </div>
        <h2 class="login-title">企业舆情智能检索</h2>
      </div>
      <el-form :model="form" size="large" @submit.prevent="handleLogin">
        <el-form-item>
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <div class="captcha-row">
            <el-input
              v-model="form.captcha"
              placeholder="请输入验证码"
              :prefix-icon="Key"
              clearable
              @keyup.enter="handleLogin"
            />
            <span class="captcha-code" title="点击刷新" @click="refreshCaptcha">
              {{ captcha }}
            </span>
          </div>
        </el-form-item>
        <el-form-item class="login-action">
          <el-button type="primary" class="login-button" @click="handleLogin">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Key, Lock, Search, User } from '@element-plus/icons-vue'

const router = useRouter()

const form = reactive({
  username: 'admin',
  password: 'admin123',
  captcha: '',
})

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const captcha = ref('')

const generateCaptcha = () => {
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)]
  }
  return code
}

const refreshCaptcha = () => {
  captcha.value = generateCaptcha()
  form.captcha = captcha.value
}

refreshCaptcha()

const handleLogin = () => {
  if (!form.username.trim()) {
    return ElMessage.warning('请输入用户名')
  }
  if (!form.password) {
    return ElMessage.warning('请输入密码')
  }
  if (!form.captcha.trim()) {
    return ElMessage.warning('请输入验证码')
  }
  if (form.captcha.trim().toUpperCase() !== captcha.value) {
    ElMessage.warning('验证码错误')
    refreshCaptcha()
    return
  }
  if (form.username.trim() !== 'admin' || form.password !== 'admin123') {
    ElMessage.error('用户名或密码错误')
    refreshCaptcha()
    return
  }
  localStorage.setItem('username', form.username.trim())
  router.push('/welcome')
}
</script>

<style scoped>
.login-container {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 15% 20%, rgba(64, 158, 255, 0.12), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(64, 158, 255, 0.1), transparent 45%),
    linear-gradient(180deg, #f5f8fc 0%, #eaf1fa 100%);
}
.login-card {
  box-sizing: border-box;
  width: 420px;
  padding: 40px 40px 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(31, 72, 128, 0.1);
}
.login-brand {
  margin-bottom: 28px;
  text-align: center;
}
.brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 14px;
  background: linear-gradient(135deg, #53a8ff, #409eff);
  border-radius: 14px;
  color: #fff;
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.3);
}
.login-title {
  margin: 0;
  color: #303133;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 1px;
}
.captcha-row {
  display: flex;
  gap: 10px;
  width: 100%;
}
.captcha-code {
  flex-shrink: 0;
  width: 108px;
  height: 40px;
  line-height: 40px;
  background: linear-gradient(135deg, #eef5ff, #dbeafe);
  border: 1px solid #c6e2ff;
  border-radius: 6px;
  color: #409eff;
  font-size: 17px;
  font-weight: 600;
  font-style: italic;
  letter-spacing: 5px;
  text-align: center;
  cursor: pointer;
  user-select: none;
  transition: opacity 0.2s;
}
.captcha-code:hover {
  opacity: 0.75;
}
.login-action {
  margin-top: 8px;
  margin-bottom: 8px;
}
.login-button {
  width: 100%;
  font-size: 15px;
  letter-spacing: 2px;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}
</style>
