<template>
  <div id="app" class="app">
    <div class="container">
      <AppHeader/>

      <main class="main-content">
        <ServerControls
            v-model:port="port"
            v-model:shortcut="selectedShortcut"
            :is-starting="isStarting"
            @start="startServer"
        />

        <ServerStatus
            v-if="serverStatus"
            :status="serverStatus"
        />

        <ConnectionLinks
            v-if="serverRunning"
            :port="port"
        />
      </main>

      <AppFooter/>
    </div>
  </div>
</template>

<script setup>
import {ref} from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ServerControls from './components/ServerControls.vue'
import ServerStatus from './components/ServerStatus.vue'
import ConnectionLinks from './components/ConnectionLinks.vue'

// Состояние
const port = ref(8080)
const selectedShortcut = ref('ctrl+shift+h')
const isStarting = ref(false)
const serverRunning = ref(false)
const serverStatus = ref(null)

// Методы
const startServer = async () => {
  if (isStarting.value) return

  isStarting.value = true
  serverStatus.value = {status: 'loading', message: 'Запуск сервера...'}

  try {
    // Имитация запуска сервера
    await new Promise(resolve => setTimeout(resolve, 1500))

    serverRunning.value = true
    serverStatus.value = {
      status: 'success',
      message: `Сервер запущен на порту ${port.value}`
    }

    registerShortcut()

  } catch (error) {
    serverStatus.value = {
      status: 'error',
      message: `Ошибка: ${error.message}`
    }
    serverRunning.value = false
  } finally {
    isStarting.value = false
  }
}

const registerShortcut = () => {
  console.log('Регистрация горячих клавиш:', selectedShortcut.value)
}
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: #0d0d0d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  padding: 20px;
}

.container {
  max-width: 720px;
  width: 100%;
  background: #1a1a1a;
  border-radius: 16px;
  padding: 28px 32px 24px;
  border: 1px solid #2a2a2a;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.9);
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>