<template>
  <router-view v-if="isLogin" />
  <div v-else class="common-layout">
    <el-container>
      <el-header><mainHeader /></el-header>
      <el-container>
        <el-aside width="200px"><menuPage /></el-aside>
        <el-main><router-view /></el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import mainHeader from './views/main-header.vue'
import menuPage from './views/menu/menu-page.vue'

const route = useRoute()
const isLogin = computed(() => route.path === '/login')
</script>

<style scoped></style>
