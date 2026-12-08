<template>
  <div class="common-layout">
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
import mainHeader from './views/main-header.vue'
import menuPage from './views/menu/menu-page.vue'
</script>

<style scoped></style>
