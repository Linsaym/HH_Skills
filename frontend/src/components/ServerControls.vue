<template>
  <div class="server-controls">
    <div class="controls-grid">
      <div class="form-group">
        <label for="port">Порт</label>
        <input
            id="port"
            :value="port"
            @input="$emit('update:port', parseInt($event.target.value) || '')"
            type="number"
            placeholder="8080"
            class="input-field"
            min="1024"
            max="65535"
        >
      </div>

      <div class="form-group">
        <label for="shortcut">Горячие клавиши</label>
        <div class="shortcut-wrapper">
          <select
              id="shortcut"
              :value="shortcut"
              @change="$emit('update:shortcut', $event.target.value)"
              class="input-field"
          >
            <option v-for="item in shortcuts" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <div
              v-if="shortcut === 'custom'"
              class="shortcut-recorder"
              @click="startRecording"
              :class="{ recording: isRecording }"
          >
            <span v-if="!isRecording">✏️ Записать</span>
            <span v-else>🔴 Запись...</span>
          </div>
        </div>
      </div>
    </div>

    <button
        class="btn-start"
        @click="$emit('start')"
        :disabled="isStarting"
    >
      <span v-if="!isStarting">▶ Запустить сервер</span>
      <span v-else>⏳ Запуск...</span>
    </button>
  </div>
</template>

<script setup>
import {ref, defineProps, defineEmits} from 'vue'

const props = defineProps({
  port: {
    type: Number,
    default: 8080
  },
  shortcut: {
    type: String,
    default: 'ctrl+shift+h'
  },
  isStarting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:port', 'update:shortcut', 'start'])

const isRecording = ref(false)

const shortcuts = [
  {label: 'Ctrl + Shift + H', value: 'ctrl+shift+h'},
  {label: 'Ctrl + Shift + S', value: 'ctrl+shift+s'},
  {label: 'Ctrl + Alt + H', value: 'ctrl+alt+h'},
  {label: 'Ctrl + Alt + S', value: 'ctrl+alt+s'},
  {label: 'F1', value: 'f1'},
  {label: 'F2', value: 'f2'},
  {label: '✏️ Пользовательская', value: 'custom'}
]

const startRecording = () => {
  if (props.shortcut !== 'custom') {
    emit('update:shortcut', 'custom')
  }
  isRecording.value = true

  const handleKeydown = (event) => {
    event.preventDefault()
    const keys = []
    if (event.ctrlKey) keys.push('Ctrl')
    if (event.shiftKey) keys.push('Shift')
    if (event.altKey) keys.push('Alt')
    if (event.metaKey) keys.push('Cmd')

    const key = event.key.length === 1 ? event.key.toUpperCase() : event.key
    if (!['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) {
      keys.push(key)
    }

    if (keys.length > 0) {
      const shortcutValue = keys.join('+').toLowerCase()
      // Добавляем кастомный шорткат в список
      const customOption = shortcuts.find(s => s.value === 'custom')
      if (customOption) {
        customOption.label = keys.join(' + ')
      }
      emit('update:shortcut', shortcutValue)
      isRecording.value = false
      window.removeEventListener('keydown', handleKeydown)
    }
  }

  window.addEventListener('keydown', handleKeydown)

  // Отмена записи через 5 секунд
  setTimeout(() => {
    if (isRecording.value) {
      isRecording.value = false
      window.removeEventListener('keydown', handleKeydown)
    }
  }, 5000)
}
</script>

<style scoped>
.server-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.controls-grid {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  color: #aaaaaa;
  font-weight: 500;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

.input-field {
  padding: 10px 14px;
  background: #252525;
  border: 1px solid #333333;
  border-radius: 8px;
  color: #e0e0e0;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  outline: none;
}

.input-field:focus {
  border-color: #8b1a1a;
  box-shadow: 0 0 0 3px rgba(139, 26, 26, 0.15);
  background: #2a2a2a;
}

.input-field:hover {
  border-color: #444444;
}

.input-field::placeholder {
  color: #666666;
}

.shortcut-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.shortcut-wrapper .input-field {
  flex: 1;
}

.shortcut-recorder {
  padding: 10px 14px;
  background: #252525;
  border: 1px solid #333333;
  border-radius: 8px;
  color: #888888;
  cursor: pointer;
  white-space: nowrap;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  user-select: none;
}

.shortcut-recorder:hover {
  border-color: #8b1a1a;
  color: #cccccc;
}

.shortcut-recorder.recording {
  border-color: #cc3333;
  color: #cc3333;
  animation: pulse-border 1s infinite;
}

@keyframes pulse-border {
  0%, 100% {
    border-color: #cc3333;
  }
  50% {
    border-color: #8b1a1a;
  }
}

.btn-start {
  padding: 12px 24px;
  background: #8b1a1a;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  letter-spacing: 0.5px;
}

.btn-start:hover:not(:disabled) {
  background: #a31f1f;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(139, 26, 26, 0.3);
}

.btn-start:active:not(:disabled) {
  transform: translateY(0px);
}

.btn-start:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .controls-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .shortcut-wrapper {
    flex-direction: column;
  }

  .shortcut-recorder {
    width: 100%;
    text-align: center;
  }
}
</style>