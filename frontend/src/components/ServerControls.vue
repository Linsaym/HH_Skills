<template>
  <div class="server-controls">
    <div class="controls-grid">
      <div class="form-group">
        <label for="port">Порт</label>
        <input
            id="port"
            :value="port"
            @input="handlePortInput"
            type="number"
            placeholder="8080"
            class="input-field"
            min="1024"
            max="65535"
        >
      </div>

      <div class="form-group">
        <label>Скрин</label>
        <div class="shortcut-display">
          <span class="shortcut-key">Alt + A</span>
        </div>
      </div>

      <div class="form-group">
        <label>Ввод</label>
        <div class="shortcut-display">
          <span class="shortcut-key">Alt + S</span>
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
import {defineProps, defineEmits} from 'vue'

const props = defineProps({
  port: {
    type: Number,
    default: 8080
  },
  isStarting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:port', 'start'])

const handlePortInput = (event) => {
  let value = event.target.value

  // Ограничение на 5 цифр
  if (value.length > 5) {
    value = value.slice(0, 5)
    event.target.value = value
  }

  const numValue = parseInt(value)
  // Если значение пустое или не число — передаём пустую строку
  if (value === '' || isNaN(numValue)) {
    emit('update:port', '')
    return
  }

  emit('update:port', numValue)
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
  grid-template-columns: 1fr 1fr 1fr;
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
  width: 100%;
  box-sizing: border-box;
}

/* Скрываем стрелки для number input */
.input-field[type="number"]::-webkit-inner-spin-button,
.input-field[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.input-field[type="number"] {
  -moz-appearance: textfield;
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

.shortcut-display {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  background: #252525;
  border: 1px solid #333333;
  border-radius: 8px;
  max-height: 39px;
  cursor: default;
  user-select: none;
  width: 100%;
  box-sizing: border-box;
}

.shortcut-key {
  color: #e0e0e0;
  font-size: 0.95rem;
  font-weight: bold;
  letter-spacing: 0.3px;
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

@media (max-width: 768px) {
  .controls-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>