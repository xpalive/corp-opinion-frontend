import { defineStore } from 'pinia'
import { dataOwnerList, type DataOwner } from '@/api/data-owner.api'
import { computed, ref } from 'vue'

// 首次加载时多个组件会同时触发请求，共用同一个 Promise 避免重复请求
let pendingList: Promise<DataOwner[]> | null = null

// export const useDataOwnerStore = defineStore('data-owner', {
//   state: () => ({
//     ownerList: null as DataOwner[] | null,
//   }),
//   getters: {
//     // 数据归属 code -> 中文名称
//     ownerMap(state): Record<string, string> {
//       return Object.fromEntries((state.ownerList ?? []).map((item) => [item.code, item.name]))
//     },
//   },
//   actions: {
//     async loadOwnerList(force = false) {
//       if (!force && this.ownerList) return this.ownerList
//       if (!force && pendingList) return pendingList
//       pendingList = dataOwnerList()
//       try {
//         this.ownerList = await pendingList
//         return this.ownerList
//       } finally {
//         pendingList = null
//       }
//     },
//   },
// })

export const useDataOwnerStore = defineStore('data-owner', () => {
  // 自己用 ref，响应式
  const ownerList = ref<DataOwner[] | null>(null)

  // getter 直接用 computed
  const ownerMap = computed(() => {
    return Object.fromEntries((ownerList.value ?? []).map((item) => [item.code, item.name]))
  })

  const loadOwnerList = async (force = false) => {
    if (!force && ownerList.value) return ownerList.value
    if (!force && pendingList) return pendingList

    pendingList = dataOwnerList()
    try {
      ownerList.value = await pendingList
      return ownerList.value
    } finally {
      pendingList = null
    }
  }

  return {
    ownerList,
    ownerMap,
    loadOwnerList,
  }
})
