<!-- welcome-page.vue -->
<template>
  <div class="welcome-container">
    <div class="welcome-card">
      <h1 class="title">企业舆情智能检索平台</h1>
      <p class="subtitle">基于多 AI 大模型能力，批量监控与查询企业公开舆情信息</p>

      <div class="desc-block">
        <h3>📌 项目简介</h3>
        <p>
          本平台用于统一管理企业名单库，支持选中一批目标企业，调用不同 AI
          平台的能力，批量检索企业相关舆情信息。
          不用分别登录各个大模型网站，在同一个后台完成企业舆情查询与汇总。
        </p>
      </div>

      <div class="desc-block">
        <h3>✅ 当前已接入平台</h3>
        <ul>
          <li>百度千帆</li>
        </ul>
      </div>

      <div class="desc-block">
        <h3>🔜 后续规划接入</h3>
        <ul>
          <li>DeepSeek</li>
          <li>豆包</li>
          <li>Google Gemini</li>
          <li>ChatGPT</li>
          <li>Anthropic Claude</li>
        </ul>
      </div>

      <div class="desc-block">
        <h3>💡 使用流程</h3>
        <ol>
          <li>维护、录入需要监控的企业名单</li>
          <li>勾选一个或多个目标企业</li>
          <li>选择想要使用的 AI 检索平台</li>
          <li>发起检索，汇总查看对应企业的舆情结果</li>
        </ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-container {
  /* padding: 40px; */
  background-color: #f5f7fa;
  min-height: 100%;
  box-sizing: border-box;
}
.welcome-card {
  /* max-width: 900px; */
  margin: 0 auto;
  background: #fff;
  border-radius: 12px;
  padding: 36px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}
.title {
  font-size: 28px;
  color: #303133;
  margin: 0 0 12px;
}
.subtitle {
  color: #606266;
  font-size: 16px;
  margin-bottom: 28px;
}
.desc-block {
  margin-top: 24px;
}
.desc-block h3 {
  margin: 0 0 10px;
  color: #409eff;
}
ul,
ol {
  padding-left: 20px;
  color: #555;
  line-height: 1.7;
}
p {
  color: #555;
  line-height: 1.7;
  margin: 0;
}
</style>
