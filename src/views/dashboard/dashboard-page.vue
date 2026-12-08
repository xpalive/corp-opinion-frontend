<template>
  <div class="container">
    <div class="search"></div>
    <div class="main-context">
      <div class="company-select-wrap">
        <div>
          <div class="scroll-container" ref="scrollRef">
            <div class="item-wrap">
              <div
                v-for="item in options"
                :key="item.value"
                class="company-option"
                :class="{ active: value === item.value }"
                @click="value = item.value"
              >
                <div class="item-name">{{ item.label }}</div>
                <div class="row-info">
                  <span class="item-time">{{ item.cache_at }}</span>
                  <span class="item-status">{{ item.status }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="float-btn-group">
        <el-button type="primary" class="btn-fixed-center" @click="prev">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <el-button type="primary" class="btn-fixed-center" @click="next">
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <div class="detail">
        { "enterpriseName" : "昆山博动轮椅配件有限公司", "creditCode" : null, "searchTime" :
        "2026-11-27T16:20:04.094996544+08:00", "summary" : "[搜索到关注的数据]\n\n#
        昆山博动轮椅配件有限公司相关新闻\n\n##
        一、企业基本概况\n\n**昆山博动轮椅配件有限公司**（英文名：Permobil (Kunshan) Co.,
        Ltd.）成立于2010年11月18日，是瑞典Permobil
        Aktiebolag旗下的**外国法人独资企业**，注册资本100万美元，位于江苏省昆山市巴城镇瑞典工业园。^[1][2]^\n\n|
        项目 | 详情 |\n|------|------|\n| **成立时间** | 2010年11月18日 |\n| **企业类型** |
        有限责任公司（外国法人独资） |\n| **法定代表人** | DAWES OWEN HEATH |\n| **注册资本** |
        100万美元（实缴100万美元） |\n| **所属行业** | 专用设备制造业/其他医疗设备及器械制造 |\n|
        **人员规模** | 100-499人（参保人数53人，属小型企业） |\n| **营业期限** | 至2040年11月17日
        |\n\n---\n\n## 二、海外投资与市场拓展动态\n\n### 1.
        海外医疗器械体系认证申请\n\n在政府专班协助下，昆山博动轮椅配件有限公司**已提交欧洲和亚太地区的医疗器械体系认证申请**，正加速开拓相关海外市场。^[1]^
        这表明公司正在积极推进产品进入欧洲及亚太市场的合规准入，属于**海外市场拓展**的重要举措。\n\n###
        2. 母公司背景与全球布局\n\n该公司为瑞典Permobil
        Aktiebolag的全资子公司，Permobil总部位于瑞典，主营电动轮椅、手动轮椅及座椅解决方案等产品。^[2]^
        作为跨国企业在华设立的生产基地，昆山博动承担着**为海外母公司提供生产制造支持**的角色，其产品通过进出口业务销往海外。\n\n###
        3.
        进出口业务与海外销售\n\n公司经营范围明确包括\"从事与本企业生产同类产品的商业批发及**进出口业务**\"，并提供售后服务。^[2]^
        这意味着公司产品直接面向海外市场进行销售和分销。\n\n---\n\n## 三、企业荣誉与资质\n\n|
        荣誉/资质 | 时间 |\n|------------|------|\n| 获评\"2018年度昆山市十佳外商投资企业\" | 2018年
        |\n| 获评市级科技研发机构 | 2024年 |\n| 具备第一类、第二类医疗器械生产资质 | 持续有效
        |\n\n^[1]^\n\n---\n\n## 四、关注方向总结\n\n| 关注方向 | 是否涉及 | 说明
        |\n|-----------|----------|------|\n| 海外投资设立子公司 | ⚠️ 间接涉及 |
        作为瑞典母公司在华子公司，母公司在全球有布局 |\n| 海外建厂 | ❌ 未涉及 |
        暂无在海外建厂的信息 |\n| 海外收购企业 | ❌ 未涉及 | 暂无相关信息 |\n| 海外设立研发中心 | ❌
        未涉及 | 暂无相关信息 |\n| 海外驻场人员/招聘 | ❌ 未涉及 | 暂无相关信息 |\n| 签订海外项目 |
        ⚠️ 间接涉及 | 提交欧洲和亚太地区认证，为进入海外市场做准备 |\n| 与海外企业技术合作 | ⚠️
        间接涉及 | 作为Permobil全资子公司，与母公司存在技术关联 |\n| 计划进行海外投资 | ⚠️ 间接涉及
        | 加速开拓欧洲和亚太市场 |\n| 受到海外制裁 | ❌ 未涉及 | 暂无相关信息 |\n\n>
        **总结**：昆山博动轮椅配件有限公司目前的海外相关动态主要集中在**依托母公司Permobil的全球网络进行产品出口**，以及**积极申请欧洲和亚太地区医疗器械认证以拓展海外市场**。暂未发现该公司自身进行海外建厂、收购、设立研发中心或受到海外制裁等方面的新闻报道。^[1][2]^",
        "requestId" : "719e36b3-5097-4200-b16e-04ff21c4ff1e", "isSafe" : true, "usage" : {
        "prompt_tokens" : 4420, "completion_tokens" : 929, "total_tokens" : 5349 }, "autoMark" :
        false, "references" : [ { "id" : 1, "title" : "昆山博动轮椅配件有限公司", "content" : "
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { ArrowRight, ArrowLeft } from '@element-plus/icons-vue'
const value = ref(1)
const scrollRef = ref<HTMLDivElement | null>(null)
const options = [
  {
    label: '三一重机有限公司',
    value: 1,
    cache_at: '缓存于 2026-11-23 17:53:27',
    status: '已处理',
  },
  {
    label: '隆扬电子(昆山)股份有限公司',
    value: 2,
    cache_at: '缓存于 2026-11-23 17:53:27',
    status: '已处理',
  },
  {
    label: '东南电梯股份有限公司',
    value: 3,
    cache_at: '缓存于 2026-11-23 17:53:27',
    status: '已处理',
  },
  {
    label: '中广核达胜加速器技术有限公司',
    value: 4,
    cache_at: '缓存于 2026-11-23 17:53:27',
    status: '已处理',
  },
  {
    label: '苏州协昌环保科技股份有限公司',
    value: 5,
    cache_at: '缓存于 2026-11-23 17:53:27',
    status: '已处理',
  },
]

const prev = () => {}
const next = () => {}
</script>

<style lang="scss" scoped>
.container {
  position: relative; // 关键！作为 absolute 的定位基准
  height: 100%;
}
.company-select-wrap {
  display: flex;
  align-items: center;
  gap: 2px;
}
.scroll-container {
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  &::-webkit-scrollbar {
    display: none;
  }
}
.item-wrap {
  display: flex;
  gap: 4px;
}
.company-option {
  padding: 8px 10px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  min-width: 180px;
  cursor: pointer;
  &.active {
    background: #409eff;
    color: #fff;
    .item-time,
    .item-status {
      color: #eef5ff;
    }
  }
  .item-name {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 4px;
    word-break: break-all;
  }
  .row-info {
    font-size: 12px;
    display: flex;
    gap: 10px;
  }
  .item-time {
    color: #909399;
  }
  .item-status {
    color: #606266;
  }
}
.float-btn-group {
  position: absolute;
  top: 220px;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  opacity: 0.5;
  display: flex;
  justify-content: space-between;
  padding: 0px;
  pointer-events: none; // 防止挡住中间内容点击
  > * {
    pointer-events: auto;
  }
  transition: opacity 0.25s ease; // 属性 时长 缓动函数
  &:hover {
    opacity: 1;
  }
}
</style>
