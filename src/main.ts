import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router, { loadRouterData } from './router'

async function bootstrap() {
  const app = createApp(App)

  app.use(createPinia())

  await loadRouterData()

  app.use(router)

  app.mount('#app')
}

bootstrap()
