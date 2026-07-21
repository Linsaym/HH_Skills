<template>
  <div class="server-status" :class="status.status">
    <span class="status-icon">{{ icon }}</span>
    <span class="status-message">{{ status.message }}</span>
  </div>
</template>

<script setup>
import {computed, defineProps} from 'vue'

const props = defineProps({
  status: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.status && value.message
    }
  }
})

const icon = computed(() => {
  const icons = {
    loading: '⏳',
    success: '✅',
    error: '❌'
  }
  return icons[props.status.status] || 'ℹ️'
})
</script>

<style scoped>
.server-status {
  padding: 10px 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
  font-size: 0.95rem;
}

.server-status.loading {
  background: #1a1a1a;
  color: #888888;
  border: 1px solid #333333;
}

.server-status.success {
  background: #0d1a0d;
  color: #66bb66;
  border: 1px solid #1a3a1a;
}

.server-status.error {
  background: #1a0d0d;
  color: #cc6666;
  border: 1px solid #3a1a1a;
}

.status-icon {
  font-size: 1.2rem;
}

.status-message {
  flex: 1;
}
</style>