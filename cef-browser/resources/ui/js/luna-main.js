// Luna Space - Main Application Controller
// Initializes and coordinates all systems

class LunaSpace {
    constructor() {
        this.initialized = false;
        this.aiPanelVisible = true;
        this.init();
    }

    async init() {
        console.log('[Luna] Initializing Luna Space...');

        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        console.log('[Luna] Setting up Luna Space...');

        // Setup event listeners
        this.setupNavigation();
        this.setupAIPanel();
        this.setupUrlBar();
        this.setupQuickActions();

        // Initialize systems
        this.initialized = true;
        console.log('[Luna] Luna Space initialized successfully');

        // Show welcome message
        this.showWelcomeMessage();
    }

    // Setup navigation controls
    setupNavigation() {
        const backBtn = document.getElementById('backBtn');
        const forwardBtn = document.getElementById('forwardBtn');
        const refreshBtn = document.getElementById('refreshBtn');

        if (backBtn) {
            backBtn.addEventListener('click', async () => {
                await window.lunaBridge.goBack();
            });
        }

        if (forwardBtn) {
            forwardBtn.addEventListener('click', async () => {
                await window.lunaBridge.goForward();
            });
        }

        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                await window.lunaBridge.reload();
            });
        }

        console.log('[Luna] Navigation controls setup');
    }

    // Setup AI panel
    setupAIPanel() {
        const aiInput = document.getElementById('aiInput');
        const aiSend = document.getElementById('aiSend');
        const aiToggle = document.getElementById('aiToggle');

        // AI input auto-resize
        if (aiInput) {
            aiInput.addEventListener('input', () => {
                aiInput.style.height = 'auto';
                aiInput.style.height = Math.min(aiInput.scrollHeight, 120) + 'px';
            });

            // Send on Enter (Shift+Enter for new line)
            aiInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendAIMessage();
                }
            });
        }

        // Send button
        if (aiSend) {
            aiSend.addEventListener('click', () => {
                this.sendAIMessage();
            });
        }

        // Toggle AI panel
        if (aiToggle) {
            aiToggle.addEventListener('click', () => {
                this.toggleAIPanel();
            });
        }

        console.log('[Luna] AI panel setup');
    }

    // Setup URL bar
    setupUrlBar() {
        const urlBar = document.getElementById('urlBar');

        if (urlBar) {
            urlBar.addEventListener('keypress', async (e) => {
                if (e.key === 'Enter') {
                    const input = urlBar.value.trim();
                    if (input) {
                        await this.navigate(input);
                    }
                }
            });

            urlBar.addEventListener('focus', () => {
                urlBar.select();
            });
        }

        console.log('[Luna] URL bar setup');
    }

    // Setup quick actions
    setupQuickActions() {
        document.querySelectorAll('.quick-action').forEach(btn => {
            btn.addEventListener('click', async () => {
                const action = btn.dataset.action;
                await this.handleQuickAction(action);
            });
        });

        console.log('[Luna] Quick actions setup');
    }

    // Send AI message
    async sendAIMessage() {
        const aiInput = document.getElementById('aiInput');
        const message = aiInput.value.trim();

        if (!message) return;

        // Clear input
        aiInput.value = '';
        aiInput.style.height = 'auto';

        // Add user message to UI
        this.addAIMessage(message, 'user');

        // Show typing indicator
        const typingId = this.addTypingIndicator();

        try {
            // Send to AI
            const response = await window.lunaAI.sendMessage(message);

            // Remove typing indicator
            this.removeTypingIndicator(typingId);

            // Add AI response to UI
            this.addAIMessage(response, 'assistant');

            // Check if response requires action
            await this.handleAIResponse(message, response);

        } catch (error) {
            this.removeTypingIndicator(typingId);
            this.addAIMessage('Sorry, I encountered an error. Please try again.', 'assistant');
            console.error('[Luna] AI error:', error);
        }
    }

    // Add AI message to UI
    addAIMessage(content, role) {
        const messagesContainer = document.getElementById('aiMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${role}`;

        const avatar = role === 'user' 
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
            : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path></svg>';

        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">${this.formatMessage(content)}</div>
        `;

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Add typing indicator
    addTypingIndicator() {
        const messagesContainer = document.getElementById('aiMessages');
        const typingDiv = document.createElement('div');
        const typingId = 'typing-' + Date.now();
        typingDiv.id = typingId;
        typingDiv.className = 'ai-message assistant';

        typingDiv.innerHTML = `
            <div class="message-avatar">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                </svg>
            </div>
            <div class="message-content" style="opacity: 0.6;">Thinking...</div>
        `;

        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        return typingId;
    }

    // Remove typing indicator
    removeTypingIndicator(id) {
        const indicator = document.getElementById(id);
        if (indicator) {
            indicator.remove();
        }
    }

    // Format message content
    formatMessage(content) {
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    // Handle AI response actions
    async handleAIResponse(userMessage, aiResponse) {
        const lowerMessage = userMessage.toLowerCase();
        const lowerResponse = aiResponse.toLowerCase();

        // Check if AI wants to navigate
        if (lowerResponse.includes('let me search') || lowerResponse.includes('opening')) {
            // Extract URL or search query
            const urlMatch = userMessage.match(/https?:\/\/[^\s]+/);
            if (urlMatch) {
                await this.navigate(urlMatch[0]);
            } else if (lowerMessage.includes('search')) {
                const query = userMessage.replace(/search (for |the )?/i, '');
                await this.navigate(query);
            }
        }

        // Check if AI wants to automate
        if (lowerMessage.includes('automate') || lowerMessage.includes('click') || lowerMessage.includes('fill')) {
            // In full implementation, parse automation steps from AI response
            console.log('[Luna] Automation requested');
        }
    }

    // Handle quick actions
    async handleQuickAction(action) {
        switch (action) {
            case 'summarize':
                this.addAIMessage('Summarize this page', 'user');
                const typingId1 = this.addTypingIndicator();
                try {
                    const summary = await window.lunaAI.summarizePage();
                    this.removeTypingIndicator(typingId1);
                    this.addAIMessage(summary, 'assistant');
                } catch (error) {
                    this.removeTypingIndicator(typingId1);
                    this.addAIMessage('Error summarizing page', 'assistant');
                }
                break;

            case 'explain':
                this.addAIMessage('Explain this page', 'user');
                const typingId2 = this.addTypingIndicator();
                try {
                    const explanation = await window.lunaAI.explainPage();
                    this.removeTypingIndicator(typingId2);
                    this.addAIMessage(explanation, 'assistant');
                } catch (error) {
                    this.removeTypingIndicator(typingId2);
                    this.addAIMessage('Error explaining page', 'assistant');
                }
                break;

            case 'search':
                document.getElementById('aiInput').value = 'Search for ';
                document.getElementById('aiInput').focus();
                break;
        }
    }

    // Navigate to URL or search
    async navigate(input) {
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

        // Navigate via bridge
        try {
            await window.lunaBridge.navigate(url);
            console.log('[Luna] Navigated to:', url);
        } catch (error) {
            console.error('[Luna] Navigation error:', error);
        }
    }

    // Toggle AI panel
    toggleAIPanel() {
        const aiPane = document.getElementById('aiPane');
        this.aiPanelVisible = !this.aiPanelVisible;

        if (this.aiPanelVisible) {
            aiPane.classList.remove('collapsed');
        } else {
            aiPane.classList.add('collapsed');
        }

        console.log('[Luna] AI panel toggled:', this.aiPanelVisible);
    }

    // Show welcome message
    showWelcomeMessage() {
        console.log('[Luna] Welcome to Luna Space!');
    }
}

// Initialize Luna Space when ready
window.lunaSpace = new LunaSpace();
console.log('[Luna] Luna Space loaded');
