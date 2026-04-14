// Comet-style AI Browser Interface

class LunaSpaceAI {
    constructor() {
        this.currentView = 'ai'; // 'ai' or 'browser'
        this.messages = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupAutoResize();
    }

    setupEventListeners() {
        // Sidebar navigation
        document.getElementById('aiBtn').addEventListener('click', () => this.showAI());
        document.getElementById('browseBtn').addEventListener('click', () => this.showBrowser());
        
        // AI input
        const aiInput = document.getElementById('aiInput');
        const aiSend = document.getElementById('aiSend');
        
        aiSend.addEventListener('click', () => this.sendMessage());
        aiInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Quick actions
        document.querySelectorAll('.quick-action').forEach(btn => {
            btn.addEventListener('click', () => {
                aiInput.value = btn.textContent;
                this.sendMessage();
            });
        });

        // URL bar
        document.getElementById('urlBar').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigate(e.target.value);
            }
        });

        // Navigation buttons
        document.getElementById('backBtn').addEventListener('click', () => this.goBack());
        document.getElementById('forwardBtn').addEventListener('click', () => this.goForward());
        document.getElementById('refreshBtn').addEventListener('click', () => this.reload());
    }

    setupAutoResize() {
        const aiInput = document.getElementById('aiInput');
        aiInput.addEventListener('input', () => {
            aiInput.style.height = 'auto';
            aiInput.style.height = Math.min(aiInput.scrollHeight, 200) + 'px';
        });
    }

    showAI() {
        this.currentView = 'ai';
        document.getElementById('aiChatContainer').style.display = 'flex';
        document.getElementById('browserContainer').classList.remove('active');
        
        // Update sidebar
        document.getElementById('aiBtn').classList.add('active');
        document.getElementById('browseBtn').classList.remove('active');
    }

    showBrowser() {
        this.currentView = 'browser';
        document.getElementById('aiChatContainer').style.display = 'none';
        document.getElementById('browserContainer').classList.add('active');
        
        // Update sidebar
        document.getElementById('aiBtn').classList.remove('active');
        document.getElementById('browseBtn').classList.add('active');
    }

    async sendMessage() {
        const input = document.getElementById('aiInput');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        input.value = '';
        input.style.height = 'auto';

        // Show typing indicator
        const typingId = this.addTypingIndicator();

        // Simulate AI response (replace with actual AI call)
        setTimeout(() => {
            this.removeTypingIndicator(typingId);
            
            // Check if it's a search/browse request
            if (message.toLowerCase().includes('search') || 
                message.toLowerCase().includes('find') ||
                message.toLowerCase().includes('browse')) {
                this.addMessage(
                    `I'll help you with that. Let me search for "${message}"...`,
                    'ai'
                );
                // Switch to browser view and search
                setTimeout(() => {
                    this.showBrowser();
                    this.navigate(message);
                }, 1000);
            } else {
                this.addMessage(
                    `I understand you want to: "${message}". This is a demo response. In the full version, I'll connect to Gemini AI to provide real answers and automation.`,
                    'ai'
                );
            }
        }, 1000);
    }

    addMessage(content, type) {
        const messagesContainer = document.getElementById('aiMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${type}`;
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${type === 'user' ? 
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>' :
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path></svg>'
                }
            </div>
            <div class="message-content">${this.formatMessage(content)}</div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        return messageDiv;
    }

    addTypingIndicator() {
        const messagesContainer = document.getElementById('aiMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-message';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                </svg>
            </div>
            <div class="message-content">
                <span style="opacity: 0.6;">Thinking...</span>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        return 'typing-indicator';
    }

    removeTypingIndicator(id) {
        const indicator = document.getElementById(id);
        if (indicator) {
            indicator.remove();
        }
    }

    formatMessage(content) {
        // Basic markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    navigate(input) {
        let url = input.trim();
        
        // Check if it's a URL or search query
        if (!url.includes('.') && !url.startsWith('http')) {
            // Search query
            url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
        } else if (!url.startsWith('http')) {
            url = 'https://' + url;
        }

        // Update URL bar
        document.getElementById('urlBar').value = url;

        // In real implementation, this would navigate the CEF browser
        console.log('Navigate to:', url);
        
        // Show browser view
        this.showBrowser();
    }

    goBack() {
        console.log('Go back');
    }

    goForward() {
        console.log('Go forward');
    }

    reload() {
        console.log('Reload');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.lunaSpace = new LunaSpaceAI();
    console.log('Luna Space AI initialized');
});
