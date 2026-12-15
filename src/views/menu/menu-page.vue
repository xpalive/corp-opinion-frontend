<template>
  <el-scrollbar>
    <el-menu router :default-active="route.path" :default-openeds="openeds">
      <template v-for="item in menuList" :key="item.path">
        <el-sub-menu v-if="item.children?.length" :index="item.path">
          <template #title>
            <el-icon>
              <component :is="iconMap[item.icon as IconKey]" />
            </el-icon>
            <span>{{ item.nameZh }}</span>
          </template>
          <el-menu-item v-for="child in item.children" :key="child.path" :index="child.path">
            <el-icon>
              <component :is="iconMap[child.icon as IconKey]" />
            </el-icon>
            <span>{{ child.nameZh }}</span>
          </el-menu-item>
        </el-sub-menu>
        <el-menu-item v-else :index="item.path">
          <!-- <el-icon><setting /></el-icon> -->
          <el-icon>
            <component :is="iconMap[item.icon as IconKey]" />
          </el-icon>
          <span>{{ item.nameZh }}</span>
        </el-menu-item>
      </template>
    </el-menu>
  </el-scrollbar>
</template>

<script setup lang="ts">
import { routerRecordService } from '@/api/router.api'
import { computed, onMounted, ref } from 'vue'
import type { RouterRecord } from '@/types/router.type'
import { iconMap, type IconKey } from '@/utils/icon-map'
import { useRoute } from 'vue-router'

const route = useRoute()

const menuList = ref<RouterRecord[]>([])

// 当前路由位于二级菜单下时，默认展开对应的一级菜单
const openeds = computed(() =>
  menuList.value
    .filter((item) => item.children?.some((child) => child.path === route.path))
    .map((item) => item.path),
)

onMounted(async () => {
  menuList.value = await routerRecordService.list()
})
</script>
