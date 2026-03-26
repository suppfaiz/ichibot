// Konfigurasi API - akan dimuat dari .env
let API_URL = 'http://localhost:8000/chat'; // Default fallback

// Load config from .env
async function loadConfig() {
    try {
        const response = await fetch('.env');
        const text = await response.text();
        
        const lines = text.split('\n');
        lines.forEach(line => {
            if (line.trim().startsWith('#') || !line.trim()) return;
            
            const [key, ...valueParts] = line.split('=');
            if (key && key.trim() === 'API_URL' && valueParts.length > 0) {
                API_URL = valueParts.join('=').trim();
                console.log('API URL loaded from .env:', API_URL);
            }
        });
    } catch (error) {
        console.warn('Could not load .env file, using default API_URL:', API_URL);
    }
}

// State management
let chatHistory = [];
let currentMode = 'general';
let isWidgetOpen = false;
let isChatViewActive = false;

// Mode configuration
const modeConfig = {
    'general': { title: '💬 General Chat', icon: '💬' },
    'support': { title: '🛠️ Customer Support', icon: '🛠️' },
    'sales': { title: '💼 Sales Inquiry', icon: '💼' },
    'custom': { title: '⚙️ Custom Mode', icon: '⚙️' }
};

// Toggle chat widget
function toggleChatWidget() {
    const widget = document.getElementById('chatWidget');
    const triggerBtn = document.getElementById('chatTriggerBtn');
    const triggerIcon = document.getElementById('chatTriggerIcon');
    
    isWidgetOpen = !isWidgetOpen;
    
    if (isWidgetOpen) {
        widget.classList.add('active');
        triggerBtn.classList.add('active');
        triggerIcon.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
    } else {
        widget.classList.remove('active');
        triggerBtn.classList.remove('active');
        triggerIcon.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"></path></svg>`;
    }
}

// Close chat widget
function closeChatWidget() {
    const widget = document.getElementById('chatWidget');
    const triggerBtn = document.getElementById('chatTriggerBtn');
    const triggerIcon = document.getElementById('chatTriggerIcon');
    
    isWidgetOpen = false;
    widget.classList.remove('active');
    triggerBtn.classList.remove('active');
    triggerIcon.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"></path></svg>`;
}

// Open chat widget
function openChatWidget() {
    const widget = document.getElementById('chatWidget');
    const triggerBtn = document.getElementById('chatTriggerBtn');
    const triggerIcon = document.getElementById('chatTriggerIcon');
    
    isWidgetOpen = true;
    widget.classList.add('active');
    triggerBtn.classList.add('active');
    triggerIcon.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
}

// Select mode and switch to chat view
function selectMode(mode) {
    currentMode = mode;
    localStorage.setItem('chatMode', mode);
    
    // Update chat title
    const chatModeTitle = document.getElementById('chatModeTitle');
    if (chatModeTitle) {
        chatModeTitle.textContent = modeConfig[mode].title;
    }
    
    // Switch to chat view
    document.getElementById('modeSelectionView').style.display = 'none';
    document.getElementById('chatView').style.display = 'flex';
    isChatViewActive = true;
    
    // Focus input
    const input = document.getElementById('widgetInput');
    if (input) {
        input.focus();
    }
    
    // Load chat history for this mode
    loadChatHistory();
}

// Back to mode selection
function backToModes() {
    document.getElementById('chatView').style.display = 'none';
    document.getElementById('modeSelectionView').style.display = 'flex';
    isChatViewActive = false;
}

// Load chat history from localStorage
function loadChatHistory() {
    const saved = localStorage.getItem(`chatHistory_${currentMode}`);
    if (saved) {
        chatHistory = JSON.parse(saved);
        const messagesContainer = document.getElementById('widgetMessages');
        messagesContainer.innerHTML = '';
        
        chatHistory.forEach(msg => {
            addMessageToUI(msg.role, msg.content, false);
        });
    } else {
        chatHistory = [];
        const messagesContainer = document.getElementById('widgetMessages');
        messagesContainer.innerHTML = '<div class="welcome-message"><p>Halo! Ada yang bisa saya bantu?</p></div>';
    }
}

// Save chat history to localStorage
function saveChatHistory() {
    localStorage.setItem(`chatHistory_${currentMode}`, JSON.stringify(chatHistory));
}

// Add message to UI
function addMessageToUI(role, content, animate = true) {
    const messagesContainer = document.getElementById('widgetMessages');
    
    // Remove welcome message if exists
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    if (role === 'user') {
        avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
    } else {
        avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>`;
    }
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    if (!animate) {
        messageDiv.style.animation = 'none';
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    return contentDiv;
}

// Add error message to UI
function addErrorMessage(errorType, errorMessage, errorDetails = null) {
    const messagesContainer = document.getElementById('widgetMessages');
    
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    
    const errorTitle = document.createElement('strong');
    errorTitle.textContent = `❌ ${errorType}`;
    errorDiv.appendChild(errorTitle);
    
    const errorText = document.createElement('div');
    errorText.textContent = errorMessage;
    errorDiv.appendChild(errorText);
    
    if (errorDetails) {
        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'error-details';
        detailsDiv.textContent = errorDetails;
        errorDiv.appendChild(detailsDiv);
    }
    
    messagesContainer.appendChild(errorDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Add typing indicator
function addTypingIndicator() {
    const messagesContainer = document.getElementById('widgetMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    messageDiv.id = 'typingIndicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';
    
    contentDiv.appendChild(typingDiv);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Send message
async function sendMessage() {
    const input = document.getElementById('widgetInput');
    const sendBtn = document.getElementById('widgetSendBtn');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Disable input
    input.disabled = true;
    sendBtn.disabled = true;
    
    // Add user message
    addMessageToUI('user', message);
    chatHistory.push({ role: 'user', content: message });
    saveChatHistory();
    
    // Clear input
    input.value = '';
    input.style.height = 'auto';
    
    // Show typing indicator
    addTypingIndicator();
    
    try {
        console.log(`[${new Date().toISOString()}] Mengirim request ke: ${API_URL}`);
        console.log('Mode:', currentMode);
        console.log('Payload:', { message, historyLength: chatHistory.length - 1 });
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                mode: currentMode,
                history: chatHistory.slice(0, -1)
            })
        });
        
        console.log(`[${new Date().toISOString()}] Response status: ${response.status} ${response.statusText}`);
        
        if (!response.ok) {
            removeTypingIndicator();
            
            let errorDetails = `Status: ${response.status} ${response.statusText}\nURL: ${API_URL}`;
            let errorMessage = '';
            
            try {
                const errorData = await response.json();
                errorDetails += `\nResponse: ${JSON.stringify(errorData, null, 2)}`;
                errorMessage = errorData.detail || errorData.message || 'Server mengembalikan error';
            } catch (e) {
                const errorText = await response.text();
                if (errorText) {
                    errorDetails += `\nResponse: ${errorText}`;
                }
                errorMessage = 'Server mengembalikan error tanpa detail';
            }
            
            if (response.status === 404) {
                errorMessage = `Endpoint tidak ditemukan. Pastikan endpoint ${API_URL} tersedia di FastAPI Anda.`;
            } else if (response.status === 500) {
                errorMessage = 'Internal server error. Periksa log FastAPI Anda untuk detail.';
            } else if (response.status === 422) {
                errorMessage = 'Format request tidak valid. Periksa struktur data yang dikirim.';
            }
            
            console.error('HTTP Error:', errorDetails);
            addErrorMessage('Kesalahan HTTP', errorMessage, errorDetails);
            return;
        }
        
        removeTypingIndicator();
        
        const botContentDiv = addMessageToUI('bot', '', true);
        let fullResponse = '';
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        console.log(`[${new Date().toISOString()}] Mulai membaca streaming response...`);
        
        while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
                console.log(`[${new Date().toISOString()}] Streaming selesai. Total karakter: ${fullResponse.length}`);
                break;
            }
            
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') continue;
                    
                    try {
                        const parsed = JSON.parse(data);
                        const token = parsed.token || parsed.content || data;
                        fullResponse += token;
                        botContentDiv.textContent = fullResponse;
                    } catch (e) {
                        fullResponse += data;
                        botContentDiv.textContent = fullResponse;
                    }
                } else if (line.trim() && !line.startsWith(':')) {
                    fullResponse += line;
                    botContentDiv.textContent = fullResponse;
                }
            }
            
            const messagesContainer = document.getElementById('widgetMessages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
        
        if (fullResponse) {
            chatHistory.push({ role: 'bot', content: fullResponse });
            saveChatHistory();
        } else {
            console.warn('Response kosong dari server');
            addErrorMessage('Peringatan', 'Server mengembalikan response kosong', 'Tidak ada data yang diterima dari streaming response');
        }
        
    } catch (error) {
        removeTypingIndicator();
        
        let errorType = 'Kesalahan Koneksi';
        let errorMessage = '';
        let errorDetails = `Error: ${error.message}\nURL: ${API_URL}\nTimestamp: ${new Date().toISOString()}`;
        
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorType = 'Kesalahan Koneksi';
            errorMessage = `Tidak dapat terhubung ke server FastAPI di ${API_URL}. Pastikan:\n1. Server FastAPI sedang berjalan\n2. URL endpoint sudah benar\n3. CORS sudah dikonfigurasi dengan benar`;
        } else if (error.name === 'AbortError') {
            errorType = 'Request Dibatalkan';
            errorMessage = 'Request ke server dibatalkan atau timeout';
        } else {
            errorType = 'Kesalahan Tidak Terduga';
            errorMessage = error.message || 'Terjadi kesalahan yang tidak diketahui';
        }
        
        console.error(`[${new Date().toISOString()}] Error:`, error);
        console.error('Stack trace:', error.stack);
        
        addErrorMessage(errorType, errorMessage, errorDetails);
    } finally {
        input.disabled = false;
        sendBtn.disabled = false;
        input.focus();
    }
}

// Smooth scroll to features
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    featuresSection.scrollIntoView({ behavior: 'smooth' });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
    // Load configuration first
    await loadConfig();
    
    const widgetInput = document.getElementById('widgetInput');
    const widgetSendBtn = document.getElementById('widgetSendBtn');
    
    // Auto-resize textarea
    if (widgetInput) {
        widgetInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 100) + 'px';
        });
        
        // Send on Enter (Shift+Enter for new line)
        widgetInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
    
    // Send button click
    if (widgetSendBtn) {
        widgetSendBtn.addEventListener('click', sendMessage);
    }
});
