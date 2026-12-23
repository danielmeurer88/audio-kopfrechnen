import { createApp } from 'vue'
import App from './App.vue'

async function bootstrap(): Promise<void> {
  // Interest invokers (`interestfor`) are only supported in recent Chrome/Edge;
  // load the polyfill only where the native API is missing.
  if (
    typeof HTMLButtonElement !== 'undefined' &&
    !('interestForElement' in HTMLButtonElement.prototype)
  ) {
    await import('interestfor')
  }
  createApp(App).mount('#app')
}

void bootstrap()
