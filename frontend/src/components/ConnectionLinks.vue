<template>
  <div class="connection-links">
    <h3 class="links-title">Доступные соединения</h3>
    <div class="links-list">
      <a
          v-for="link in links"
          :key="link.type"
          :href="link.url"
          target="_blank"
          class="link-item"
          :class="link.type"
      >
        <span class="link-icon">{{ link.icon }}</span>
        <span class="link-label">{{ link.label }}</span>
        <span class="link-url">{{ link.url }}</span>
        <span class="link-arrow">→</span>
      </a>
    </div>
  </div>
</template>

<script setup>
import {computed, defineProps} from 'vue'

const props = defineProps({
  port: {
    type: Number,
    required: true
  }
})

const links = computed(() => {
  const localIp = getLocalIP()

  return [
    {
      type: 'local',
      label: 'Локальный',
      url: `http://localhost:${props.port}`,
      icon: '🏠'
    },
    {
      type: 'network',
      label: 'Сеть',
      url: `http://${localIp}:${props.port}`,
      icon: '🌐'
    },
    {
      type: 'external',
      label: 'Внешний',
      url: `https://${getPublicIP()}:${props.port}`,
      icon: '🌍'
    }
  ]
})

const getLocalIP = () => {
  // В реальном приложении здесь будет получение локального IP через Wails
  return '192.168.1.100'
}

const getPublicIP = () => {
  // В реальном приложении здесь будет получение публичного IP через Wails
  return 'your-public-ip.com'
}
</script>

<style scoped>
.connection-links {
  background: #151515;
  border-radius: 10px;
  padding: 16px 20px;
  border: 1px solid #252525;
}

.links-title {
  color: #888888;
  font-size: 0.85rem;
  margin-bottom: 12px;
  font-weight: 400;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.links-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.link-item {
  display: grid;
  grid-template-columns: 24px 80px 1fr 24px;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: #1a1a1a;
  border-radius: 8px;
  text-decoration: none;
  color: #888888;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.link-item:hover {
  background: #222222;
  border-color: #333333;
  transform: translateX(2px);
}

.link-item.local:hover {
  border-color: #4a8aff;
}

.link-item.network:hover {
  border-color: #4aff8b;
}

.link-item.external:hover {
  border-color: #ff6b4a;
}

.link-icon {
  font-size: 1.2rem;
}

.link-label {
  font-weight: 500;
  font-size: 0.9rem;
  color: #aaaaaa;
}

.link-url {
  font-size: 0.85rem;
  color: #666666;
  font-family: 'Courier New', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-item:hover .link-url {
  color: #888888;
}

.link-arrow {
  opacity: 0.2;
  transition: all 0.2s ease;
  text-align: right;
}

.link-item:hover .link-arrow {
  opacity: 0.6;
  transform: translateX(2px);
}

@media (max-width: 600px) {
  .link-item {
    grid-template-columns: 24px 60px 1fr 24px;
    gap: 8px;
    padding: 8px 12px;
  }

  .link-label {
    font-size: 0.8rem;
  }

  .link-url {
    font-size: 0.75rem;
  }
}
</style>