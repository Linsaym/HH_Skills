// Основной JavaScript для веб-страницы

document.addEventListener('DOMContentLoaded', function () {
    // Элементы DOM
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const imagePreview = document.getElementById('imagePreview');
    const screenshotPreview = document.getElementById('screenshotPreview');
    const clearImage = document.getElementById('clearImage');
    const codeInput = document.getElementById('codeInput');
    const sendToType = document.getElementById('sendToType');
    const formatCode = document.getElementById('formatCode');
    const codePreview = document.getElementById('codePreview');
    const highlightedCode = document.getElementById('highlightedCode');
    const connectionStatus = document.getElementById('connectionStatus');

    // Состояние
    let currentImages = [];

    // Инициализация Highlight.js
    if (typeof hljs !== 'undefined') {
        hljs.highlightAll();
    }

    // Обработчики для загрузки изображений
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        handleFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        fileInput.value = ''; // Сброс для повторного выбора
    });

    function handleFiles(files) {
        const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

        if (imageFiles.length === 0) {
            alert('Пожалуйста, выберите изображения');
            return;
        }

        // Добавляем новые изображения к существующим
        currentImages = [...currentImages, ...imageFiles];
        showImagePreview(currentImages);
    }

    function showImagePreview(images) {
        if (images.length === 0) {
            imagePreview.classList.add('hidden');
            dropZone.classList.remove('hidden');
            return;
        }

        // Показываем последнее добавленное изображение
        const lastImage = images[images.length - 1];
        const reader = new FileReader();
        reader.onload = (e) => {
            screenshotPreview.src = e.target.result;
            imagePreview.classList.remove('hidden');
            dropZone.classList.add('hidden');
        };
        reader.readAsDataURL(lastImage);
    }

    clearImage.addEventListener('click', () => {
        currentImages = [];
        imagePreview.classList.add('hidden');
        dropZone.classList.remove('hidden');
    });

    // Обработчик для автоматической подсветки кода
    codeInput.addEventListener('input', function () {
        const code = this.value;
        if (code.trim()) {
            codePreview.classList.remove('hidden');
            highlightedCode.textContent = code;
            if (typeof hljs !== 'undefined') {
                hljs.highlightElement(highlightedCode);
            }
        } else {
            codePreview.classList.add('hidden');
        }
    });

    // Форматирование кода
    formatCode.addEventListener('click', async function () {
        const code = codeInput.value;
        if (!code.trim()) {
            alert('Введите код для форматирования');
            return;
        }

        try {
            // Простая попытка форматирования
            if (code.includes('{') || code.includes('function') || code.includes('=>')) {
                // Это может быть JavaScript
                try {
                    const formatted = formatJavaScript(code);
                    codeInput.value = formatted;
                    // Триггерим событие input для обновления предпросмотра
                    codeInput.dispatchEvent(new Event('input'));
                } catch (e) {
                    alert('Ошибка при форматировании кода');
                }
            } else {
                alert('Не удалось определить язык кода');
            }
        } catch (e) {
            alert('Ошибка при форматировании');
        }
    });

    // Функция для форматирования JavaScript кода
    function formatJavaScript(code) {
        try {
            // Простое форматирование - добавляем отступы
            const lines = code.split('\n');
            let formatted = '';
            let indent = 0;
            const indentSpaces = 2;

            for (let line of lines) {
                line = line.trim();
                if (line === '') continue;

                // Уменьшаем отступ для закрывающих скобок
                if (line.startsWith('}') || line.startsWith(']') || line.startsWith(')')) {
                    indent = Math.max(0, indent - 1);
                }

                formatted += ' '.repeat(indent * indentSpaces) + line + '\n';

                // Увеличиваем отступ для открывающих скобок
                if (line.endsWith('{') || line.endsWith('[') || line.endsWith('(')) {
                    indent++;
                }
            }

            return formatted;
        } catch (e) {
            return code;
        }
    }

    // Отправка текста на печать
    sendToType.addEventListener('click', async function () {
        const text = codeInput.value.trim();
        if (!text) {
            alert('Введите текст для печати');
            return;
        }

        try {
            const response = await fetch('/api/type', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({text: text})
            });

            if (response.ok) {
                const result = await response.json();
                showNotification('Текст отправлен на печать', 'success');
            } else {
                showNotification('Ошибка при отправке', 'error');
            }
        } catch (error) {
            showNotification('Ошибка подключения к серверу', 'error');
        }
    });

    // Отправка скриншота на сервер
    async function sendScreenshotToServer(imageData) {
        try {
            const formData = new FormData();
            formData.append('screenshot', imageData);

            const response = await fetch('/api/screenshot', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                showNotification('Скриншот отправлен', 'success');
            } else {
                showNotification('Ошибка при отправке скриншота', 'error');
            }
        } catch (error) {
            showNotification('Ошибка подключения к серверу', 'error');
        }
    }

    // Уведомления
    function showNotification(message, type = 'info') {
        const colors = {
            success: '#48bb78',
            error: '#fc8181',
            info: '#667eea'
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 24px;
            background: ${colors[type] || colors.info};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Добавляем CSS анимации через стили
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // Проверка статуса подключения
    async function checkConnection() {
        try {
            const response = await fetch('/');
            if (response.ok) {
                connectionStatus.textContent = '✅ Подключено';
                connectionStatus.className = 'status-badge online';
            } else {
                connectionStatus.textContent = '❌ Ошибка соединения';
                connectionStatus.className = 'status-badge offline';
            }
        } catch (error) {
            connectionStatus.textContent = '❌ Нет соединения';
            connectionStatus.className = 'status-badge offline';
        }
    }

    // Проверяем подключение каждые 30 секунд
    checkConnection();
    setInterval(checkConnection, 30000);

    // Поддержка горячих клавиш (для совместимости с основной программой)
    document.addEventListener('keydown', function (e) {
        if (e.altKey && e.key === 's') {
            e.preventDefault();
            sendToType.click();
        }
    });

    console.log('HH Skills Веб-помощник загружен');
});