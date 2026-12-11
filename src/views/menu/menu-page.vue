<template>
  <el-scrollbar>
    <el-menu router :default-active="route.path">
      <el-menu-item v-for="item in menuList" :key="item.path" :index="item.path">
        <!-- <el-icon><setting /></el-icon> -->
        <el-icon>
          <component :is="iconMap[item.icon as IconKey]" />
        </el-icon>
        <span>{{ item.nameZh }}</span>
      </el-menu-item>
    </el-menu>
  </el-scrollbar>
</template>

<script setup lang="ts">
import { routerRecordService } from '@/api/router.api'
import { onMounted, ref } from 'vue'
import type { RouterRecord } from '@/types/router.type'
import { iconMap, type IconKey } from '@/utils/icon-map'
import { useRoute } from 'vue-router'

const route = useRoute()

const menuList = ref<RouterRecord[]>([])

onMounted(async () => {
  menuList.value = await routerRecordService.list()
})
</script>
