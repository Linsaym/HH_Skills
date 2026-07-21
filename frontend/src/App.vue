<template>
  <div id="app" class="app">
    <!-- Кастомная верхняя панель -->
    <div class="titlebar">
      <div class="titlebar-drag-area" @mousedown="startDrag">
        <div class="titlebar-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="12" height="12" rx="2" stroke="#666666" stroke-width="1.5"/>
            <path d="M5 2V5H2" stroke="#666666" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="titlebar-title">HH Skills</span>
      </div>
      <div class="titlebar-controls">
        <button class="titlebar-btn minimize" @click="minimizeWindow" title="Свернуть">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="2" y="5" width="8" height="1.5" fill="currentColor"/>
          </svg>
        </button>
        <button class="titlebar-btn maximize" @click="toggleMaximize" title="Развернуть">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="1.5" y="1.5" width="9" height="9" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
          </svg>
        </button>
        <button class="titlebar-btn close" @click="closeWindow" title="Закрыть">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" stroke="currentColor" stroke-width="1.5"/>
            <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Основной контент с прокруткой -->
    <div class="container scrollable-content">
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

// Drag and drop через Wails Runtime
const startDrag = (event) => {
  // Проверяем, что клик не по кнопкам управления
  if (event.target.closest('.titlebar-controls')) {
    return
  }

  try {
    // Используем Wails Runtime для перетаскивания
    if (window.runtime && window.runtime.WindowStartDrag) {
      window.runtime.WindowStartDrag()
    } else if (window.wails && window.wails.Runtime && window.wails.Runtime.WindowStartDrag) {
      window.wails.Runtime.WindowStartDrag()
    } else {
      // Альтернативный метод для WebView2
      if (window.chrome && window.chrome.webview) {
        window.chrome.webview.postMessage('drag')
      }
    }
  } catch (error) {
    console.error('Failed to start drag:', error)
  }
}

// Методы для управления окном
const minimizeWindow = () => {
  try {
    if (window.runtime && window.runtime.WindowMinimise) {
      window.runtime.WindowMinimise()
    } else if (window.wails && window.wails.Runtime) {
      window.wails.Runtime.WindowMinimise()
    }
  } catch (error) {
    console.error('Failed to minimize window:', error)
  }
}

const toggleMaximize = () => {
  try {
    if (window.runtime && window.runtime.WindowToggleMaximise) {
      window.runtime.WindowToggleMaximise()
    } else if (window.wails && window.wails.Runtime) {
      window.wails.Runtime.WindowToggleMaximise()
    }
  } catch (error) {
    console.error('Failed to toggle maximize:', error)
  }
}

const closeWindow = () => {
  try {
    if (window.runtime && window.runtime.Quit) {
      window.runtime.Quit()
    } else if (window.wails && window.wails.Runtime) {
      window.wails.Runtime.Quit()
    }
  } catch (error) {
    console.error('Failed to close window:', error)
  }
}

const startServer = async () => {
  if (isStarting.value) return

  isStarting.value = true
  serverStatus.value = {status: 'loading', message: 'Запуск сервера...'}

  try {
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
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #1a1a1a;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  user-select: none;
}

.container {
  flex: 1;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 24px 32px 20px;
  background: #1a1a1a;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  min-height: 0;
  /* Скрываем скроллбар для этого контейнера */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.container::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

/* Кастомная верхняя панель */
.titlebar {
  height: 40px;
  min-height: 40px;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  border-bottom: 1px solid #2a2a2a;
  flex-shrink: 0;
}

/* Область для перетаскивания */
.titlebar-drag-area {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  height: 100%;
  cursor: default;
  padding-left: 4px;
}

.titlebar-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.5;
}

.titlebar-title {
  color: #888888;
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0.3px;
}

/* Кнопки управления */
.titlebar-controls {
  display: flex;
  gap: 4px;
}

.titlebar-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #666666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  padding: 0;
}

.titlebar-btn:hover {
  background: #2a2a2a;
  color: #aaaaaa;
}

.titlebar-btn.close:hover {
  background: #8b1a1a;
  color: #ffffff;
}

.titlebar-btn svg {
  width: 12px;
  height: 12px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

@media (max-width: 600px) {
  .container {
    padding: 16px 16px 12px;
  }

  .titlebar-title {
    font-size: 0.75rem;
  }

  .titlebar-btn {
    width: 28px;
    height: 28px;
  }
}
</style>