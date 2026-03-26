// Toggle chat popup menu
function toggleChatPopup() {
    const menu = document.getElementById('chatPopupMenu');
    menu.classList.toggle('active');
}

// Close chat popup
function closeChatPopup() {
    const menu = document.getElementById('chatPopupMenu');
    menu.classList.remove('active');
}

// Open chat popup directly
function openChatPopup() {
    const menu = document.getElementById('chatPopupMenu');
    menu.classList.add('active');
}

// Select mode and redirect to chat interface
function selectMode(mode) {
    console.log('Selected mode:', mode);
    // Simpan mode yang dipilih ke localStorage
    localStorage.setItem('chatMode', mode);
    // Redirect ke halaman chat
    window.location.href = `index.html?mode=${mode}`;
}

// Smooth scroll to features section
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    featuresSection.scrollIntoView({ behavior: 'smooth' });
}

// Close popup when clicking outside
document.addEventListener('click', function(event) {
    const container = document.getElementById('chatPopupContainer');
    const menu = document.getElementById('chatPopupMenu');
    const triggerBtn = document.getElementById('chatTriggerBtn');
    
    if (container && !container.contains(event.target)) {
        menu.classList.remove('active');
    }
});
