<template>
  <div id="app" class="container">
    <h1>HH Skills</h1>

    <!-- Key Binding Section -->
    <div class="section">
      <h2>Key Binding</h2>
      <div class="binding-control">
        <label for="keyBind">Bind Key:</label>
        <input
            id="keyBind"
            v-model="boundKey"
            @keydown="handleKeyDown"
            placeholder="Press any key"
            class="key-input"
        />
        <button @click="saveKeyBinding" class="btn btn-primary">
          Save Binding
        </button>
        <span v-if="bindingStatus" class="status-message">
          {{ bindingStatus }}
        </span>
      </div>
    </div>

    <!-- Port Control Section -->
    <div class="section">
      <h2>Server Control</h2>
      <div class="port-control">
        <label for="portInput">Port:</label>
        <input
            id="portInput"
            v-model="port"
            type="number"
            min="1024"
            max="65535"
            class="port-input"
        />
        <button @click="toggleServer" class="btn" :class="isRunning ? 'btn-danger' : 'btn-success'">
          {{ isRunning ? 'Stop' : 'Start' }}
        </button>
        <span v-if="serverStatus" class="status-message" :class="isRunning ? 'status-success' : 'status-error'">
          {{ serverStatus }}
        </span>
      </div>
    </div>

    <!-- Buffer Section -->
    <div class="section">
      <h2>Buffer
        <span class="hint">
          (Press {{ boundKey || 'not set' }} to execute)
        </span>
      </h2>
      <textarea
          v-model="buffer"
          @input="updateBuffer"
          class="buffer-textarea"
          placeholder="Write your code here..."
          rows="15"
      ></textarea>
      <div class="buffer-actions">
        <button @click="clearBuffer" class="btn btn-secondary">
          Clear
        </button>
        <button @click="executeBuffer" class="btn btn-primary">
          Execute ({{ boundKey || 'no key' }})
        </button>
        <span v-if="executionResult" class="execution-result">
          {{ executionResult }}
        </span>
      </div>
    </div>

    <!-- Global Key Listener -->
    <div
        tabindex="0"
        @keydown="globalKeyHandler"
        class="key-listener"
    ></div>
  </div>
</template>

<script>
import {nextTick, onMounted, ref} from 'vue'
import {
  BindKey,
  ExecuteBuffer,
  GetInitialState,
  SetPort,
  StartServer,
  StopServer,
  UpdateBuffer
} from '../wailsjs/go/main/App'

export default {
  name: 'App',
  setup() {
    // Reactive state
    const boundKey = ref('F1')
    const port = ref('8080')
    const buffer = ref('')
    const isRunning = ref(false)
    const bindingStatus = ref('')
    const serverStatus = ref('')
    const executionResult = ref('')
    const isListening = ref(false)

    // Load initial state
    const loadInitialState = async () => {
      try {
        const state = await GetInitialState()
        boundKey.value = state.boundKey || 'F1'
        port.value = state.port || '8080'
        buffer.value = state.buffer || ''
        isRunning.value = state.isRunning || false
      } catch (error) {
        console.error('Failed to load initial state:', error)
      }
    }

    // Key binding functions
    const handleKeyDown = (event) => {
      event.preventDefault()
      const key = event.key
      // Map special keys to readable names
      const keyMap = {
        'Control': 'Ctrl',
        'Shift': 'Shift',
        'Alt': 'Alt',
        'Meta': 'Win',
        'Escape': 'Esc',
        'ArrowUp': '↑',
        'ArrowDown': '↓',
        'ArrowLeft': '←',
        'ArrowRight': '→',
      }
      boundKey.value = keyMap[key] || key.toUpperCase()
    }

    const saveKeyBinding = async () => {
      try {
        await BindKey(boundKey.value)
        bindingStatus.value = `Key "${boundKey.value}" bound successfully!`
        setTimeout(() => {
          bindingStatus.value = ''
        }, 3000)
      } catch (error) {
        bindingStatus.value = `Error: ${error.message}`
        setTimeout(() => {
          bindingStatus.value = ''
        }, 3000)
      }
    }

    // Server control functions
    const toggleServer = async () => {
      try {
        if (isRunning.value) {
          await StopServer()
          isRunning.value = false
          serverStatus.value = 'Server stopped'
        } else {
          await SetPort(port.value)
          await StartServer()
          isRunning.value = true
          serverStatus.value = `Server running on port ${port.value}`
        }
        setTimeout(() => {
          serverStatus.value = ''
        }, 3000)
      } catch (error) {
        serverStatus.value = `Error: ${error.message}`
        setTimeout(() => {
          serverStatus.value = ''
        }, 3000)
      }
    }

    // Buffer functions
    const updateBuffer = async () => {
      try {
        await UpdateBuffer(buffer.value)
      } catch (error) {
        console.error('Failed to update buffer:', error)
      }
    }

    const clearBuffer = () => {
      buffer.value = ''
      updateBuffer()
      executionResult.value = ''
    }

    const executeBuffer = async () => {
      try {
        const result = await ExecuteBuffer()
        executionResult.value = result
        setTimeout(() => {
          executionResult.value = ''
        }, 5000)
      } catch (error) {
        executionResult.value = `Error: ${error.message}`
        setTimeout(() => {
          executionResult.value = ''
        }, 5000)
      }
    }

    // Global key handler
    const globalKeyHandler = (event) => {
      // Only execute if the key matches and we're not typing in input fields
      const target = event.target
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return
      }

      const pressedKey = event.key.toUpperCase()
      if (pressedKey === boundKey.value.toUpperCase()) {
        event.preventDefault()
        executeBuffer()
      }
    }

    // Lifecycle hooks
    onMounted(() => {
      loadInitialState()
      // Focus the key listener
      nextTick(() => {
        const listener = document.querySelector('.key-listener')
        if (listener) {
          listener.focus()
        }
      })
    })

    return {
      boundKey,
      port,
      buffer,
      isRunning,
      bindingStatus,
      serverStatus,
      executionResult,
      handleKeyDown,
      saveKeyBinding,
      toggleServer,
      updateBuffer,
      clearBuffer,
      executeBuffer,
      globalKeyHandler,
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

h1 {
  color: #2c3e50;
  border-bottom: 2px solid #3498db;
  padding-bottom: 10px;
  margin-bottom: 30px;
}

.section {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 25px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.section h2 {
  margin-top: 0;
  color: #34495e;
  font-size: 1.3rem;
}

.hint {
  font-size: 0.8rem;
  color: #7f8c8d;
  font-weight: normal;
}

.binding-control, .port-control {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.key-input {
  width: 100px;
  padding: 8px 12px;
  border: 2px solid #bdc3c7;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
  font-weight: bold;
  background: white;
}

.port-input {
  width: 80px;
  padding: 8px 12px;
  border: 2px solid #bdc3c7;
  border-radius: 4px;
  font-size: 14px;
}

.buffer-textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #bdc3c7;
  border-radius: 4px;
  font-size: 14px;
  font-family: 'Courier New', monospace;
  resize: vertical;
  background: white;
  box-sizing: border-box;
}

.buffer-textarea:focus {
  border-color: #3498db;
  outline: none;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  color: white;
}

.btn-primary {
  background: #3498db;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-success {
  background: #27ae60;
}

.btn-success:hover {
  background: #229954;
}

.btn-danger {
  background: #e74c3c;
}

.btn-danger:hover {
  background: #c0392b;
}

.btn-secondary {
  background: #95a5a6;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

.buffer-actions {
  margin-top: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.status-message {
  font-size: 14px;
  padding: 4px 10px;
  border-radius: 4px;
  background: #ecf0f1;
}

.status-success {
  background: #d5f5e3;
  color: #27ae60;
}

.status-error {
  background: #fadbd8;
  color: #e74c3c;
}

.execution-result {
  background: #fef9e7;
  color: #f39c12;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  border: 1px solid #f9e79f;
}

.key-listener {
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

label {
  font-weight: 500;
  color: #2c3e50;
}
</style>