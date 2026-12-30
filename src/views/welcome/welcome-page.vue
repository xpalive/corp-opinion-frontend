<!-- welcome-page.vue -->
<template>
  <div class="welcome-container">
    <div class="welcome-card">
      <header class="welcome-header">
        <h1 class="title">企业舆情智能检索平台</h1>
        <p class="subtitle">基于多 AI 大模型能力，批量监控与查询企业公开舆情信息</p>
      </header>

      <section class="desc-block">
        <h3>📌 项目简介</h3>
        <div class="intro-card">
          <p>
            本平台用于统一管理企业名单与舆情检索配置，支持按数据归属、AI
            搜索供应商、关键词分类和提示词批量检索企业公开舆情信息，并对检索结果进行 AI
            分析、标签归类、人工确认与导出。
          </p>
          <p>
            无需分别登录各个大模型网站，在同一个后台即可完成企业舆情查询、分析与汇总，并可配置定时任务自动执行。
          </p>
        </div>
      </section>

      <section class="desc-block">
        <h3>🧩 核心功能</h3>
        <ul class="feature-list">
          <li>
            <span class="feature-title">企业名单</span>
            维护目标企业信息，支持批量导入
          </li>
          <li>
            <span class="feature-title">检索配置</span>
            统一管理数据归属、AI 搜索供应商、提示词与关键词分类
          </li>
          <li>
            <span class="feature-title">标签体系</span>
            按关键词分类维护一级、二级标签，支持自动与手动打标签
          </li>
          <li>
            <span class="feature-title">企业舆情缓存</span>
            批量检索与自定义搜索，按企业汇总舆情结果
          </li>
          <li>
            <span class="feature-title">舆情详情</span>
            AI 智能分析、人工确认、处理状态筛选与 Excel 导出
          </li>
          <li>
            <span class="feature-title">定时任务</span>
            配置企业舆情搜索与 AI 分析任务，按定时策略自动执行并查看运行日志
          </li>
        </ul>
      </section>

      <div class="platform-row">
        <section class="desc-block">
          <h3>✅ 当前已接入平台</h3>
          <ul class="platform-list active">
            <li>百度千帆</li>
            <li>DeepSeek</li>
          </ul>
        </section>

        <section class="desc-block">
          <h3>🔜 后续规划接入</h3>
          <ul class="platform-list">
            <li>更多平台持续规划中</li>
          </ul>
        </section>
      </div>

      <section class="desc-block">
        <h3>💡 使用流程</h3>
        <ol class="step-list">
          <li>在「系统设置」中配置数据归属、AI 搜索供应商和定时策略</li>
          <li>在「标签管理」「提示词管理」中维护关键词分类及检索提示词</li>
          <li>在「企业名单」中维护或批量导入需要监控的企业</li>
          <li>在「企业舆情搜索缓存」中选择企业、供应商、关键词分类和提示词，发起检索</li>
          <li>
            在「企业舆情详情」中查看结果，进行 AI 分析、打标签、人工确认，支持按处理状态筛选和导出
          </li>
          <li>在「定时任务管理」中配置企业舆情搜索与 AI 分析任务，实现定时自动执行</li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.welcome-container {
  box-sizing: border-box;
}
.welcome-card {
  box-sizing: border-box;
}
.welcome-header {
  padding-bottom: 14px;
  border-bottom: 1px solid #ebeef5;
}
.title {
  font-size: 22px;
  color: #303133;
  margin: 0 0 8px;
}
.subtitle {
  color: #909399;
  font-size: 14px;
  margin: 0;
}
.desc-block {
  margin-top: 20px;
}
.desc-block h3 {
  margin: 0 0 10px;
  font-size: 15px;
  color: #409eff;
}
.intro-card {
  max-width: 820px;
  padding: 12px 16px;
  background: #f5f9ff;
  border-left: 3px solid #409eff;
  border-radius: 4px;
}
.intro-card p {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.8;
}
.intro-card p + p {
  margin-top: 6px;
}
.feature-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  max-width: 1080px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.feature-list li {
  padding: 8px 12px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
}
.feature-title {
  margin-right: 6px;
  color: #303133;
  font-weight: 600;
}
.platform-row {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
}
.platform-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.platform-list li {
  padding: 3px 12px;
  background: #f4f4f5;
  border-radius: 12px;
  color: #909399;
  font-size: 13px;
}
.platform-list.active li {
  background: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
}
.step-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}
.step-list li {
  position: relative;
  padding-left: 32px;
  color: #606266;
  font-size: 14px;
  line-height: 1.7;
  counter-increment: step;
}
.step-list li::before {
  content: counter(step);
  position: absolute;
  top: 2px;
  left: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ecf5ff;
  border-radius: 50%;
  color: #409eff;
  font-size: 12px;
  font-weight: 600;
}
@media (max-width: 960px) {
  .feature-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 768px) {
  .platform-row {
    gap: 0;
  }
  .feature-list {
    grid-template-columns: 1fr;
  }
}
</style>
