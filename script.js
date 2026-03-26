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
let currentMode = 'general'; // Default mode

// Get mode dari URL parameter atau localStorage
function initializeMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const modeFromUrl = urlParams.get('mode');
    const modeFromStorage = localStorage.getItem('chatMode');
    
    currentMode = modeFromUrl || modeFromStorage || 'general';
    localStorage.setItem('chatMode', currentMode);
    
    // Update header dengan mode yang dipilih
    updateHeaderWithMode();
}

// Update header untuk menampilkan mode
function updateHeaderWithMode() {
    const header = document.querySelector('.chat-header h1');
    const modeNames = {
        'general': 'General Chat',
        'support': 'Customer Support',
        'sales': 'Sales Inquiry',
        'custom': 'Custom Mode'
    };
    
    const modeIcons = {
        'general': '💬',
        'support': '🛠️',
        'sales': '💼',
        'custom': '⚙️'
    };
    
    if (header) {
        header.textContent = `${modeIcons[currentMode]} ${modeNames[currentMode]}`;
    }
}

// DOM elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');

// Load chat history dari localStorage
function loadChatHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        chatHistory = JSON.parse(saved);
        chatHistory.forEach(msg => {
            addMessageToUI(msg.role, msg.content, false);
        });
    }
}

// Save chat history ke localStorage
function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// Add message ke UI
function addMessageToUI(role, content, animate = true) {
    // Remove welcome message jika ada
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    if (role === 'user') {
        avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
    } else {
        avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>`;
    }
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    if (!animate) {
        messageDiv.style.animation = 'none';
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return contentDiv;
}

// Add error message ke UI
function addErrorMessage(errorType, errorMessage, errorDetails = null) {
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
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
    
    chatMessages.appendChild(errorDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add typing indicator
function addTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    messageDiv.id = 'typingIndicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';
    
    contentDiv.appendChild(typingDiv);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Send message dengan streaming
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    // Disable input
    userInput.disabled = true;
    sendBtn.disabled = true;
    
    // Add user message
    addMessageToUI('user', message);
    chatHistory.push({ role: 'user', content: message });
    saveChatHistory();
    
    // Clear input
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Show typing indicator
    addTypingIndicator();
    
    try {
        console.log(`[${new Date().toISOString()}] Mengirim request ke: ${API_URL}`);
        console.log('Mode:', currentMode);
        console.log('Payload:', { message, historyLength: chatHistory.length - 1 });
        
        // Kirim request ke FastAPI dengan streaming
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                mode: currentMode, // Kirim mode yang dipilih
                history: chatHistory.slice(0, -1) // Kirim history tanpa pesan terakhir
            })
        });
        
        console.log(`[${new Date().toISOString()}] Response status: ${response.status} ${response.statusText}`);
        
        if (!response.ok) {
            removeTypingIndicator();
            
            let errorDetails = `Status: ${response.status} ${response.statusText}\nURL: ${API_URL}`;
            let errorMessage = '';
            
            // Coba parse error response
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
        
        // Remove typing indicator
        removeTypingIndicator();
        
        // Buat element untuk bot response
        const botContentDiv = addMessageToUI('bot', '', true);
        let fullResponse = '';
        
        // Read streaming response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        console.log(`[${new Date().toISOString()}] Mulai membaca streaming response...`);
        
        while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
                console.log(`[${new Date().toISOString()}] Streaming selesai. Total karakter: ${fullResponse.length}`);
                break;
            }
            
            // Decode chunk
            const chunk = decoder.decode(value, { stream: true });
            
            // Parse SSE format jika API menggunakan Server-Sent Events
            // Sesuaikan parsing ini dengan format response FastAPI Anda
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
                        // Jika bukan JSON, tambahkan langsung
                        fullResponse += data;
                        botContentDiv.textContent = fullResponse;
                    }
                } else if (line.trim() && !line.startsWith(':')) {
                    // Handle non-SSE streaming
                    fullResponse += line;
                    botContentDiv.textContent = fullResponse;
                }
            }
            
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        // Save bot response ke history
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
        // Enable input
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// Clear chat history
function clearChat() {
    if (confirm('Hapus semua riwayat percakapan?')) {
        chatHistory = [];
        localStorage.removeItem('chatHistory');
        chatMessages.innerHTML = '<div class="welcome-message"><p>Selamat datang! Silakan mulai percakapan.</p></div>';
    }
}

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// Send message on Enter (Shift+Enter for new line)
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Event listeners
sendBtn.addEventListener('click', sendMessage);
clearBtn.addEventListener('click', clearChat);

// Initialize - load config first, then mode and history
(async function init() {
    await loadConfig();
    initializeMode();
    loadChatHistory();
})();
