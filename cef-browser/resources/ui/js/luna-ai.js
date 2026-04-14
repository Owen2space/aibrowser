// Luna Space - AI Integration with Gemini API

class LunaAI {
    constructor() {
        this.apiKey = null;
        this.conversationHistory = [];
        this.isProcessing = false;
        this.init();
    }

    init() {
        console.log('[AI] Initializing Luna AI...');
        // Load API key from settings (in production, this would be stored securely)
        this.loadApiKey();
    }

    async loadApiKey() {
        // In production, load from secure storage
        // For now, we'll use a placeholder
        this.apiKey = localStorage.getItem('gemini_api_key');
        if (!this.apiKey) {
            console.warn('[AI] No Gemini API key found. AI features will be limited.');
        }
    }

    async sendMessage(message, context = {}) {
        if (this.isProcessing) {
            throw new Error('AI is already processing a request');
        }

        this.isProcessing = true;

        try {
            // Add user message to history
            this.conversationHistory.push({
                role: 'user',
                content: message
            });

            // Get page context if available
            const pageContext = await this.getPageContext();
            
            // Build prompt with context
            const prompt = this.buildPrompt(message, pageContext, context);

            // Call Gemini API
            const response = await this.callGeminiAPI(prompt);

            // Add AI response to history
            this.conversationHistory.push({
                role: 'assistant',
                content: response
            });

            this.isProcessing = false;
            return response;

        } catch (error) {
            this.isProcessing = false;
            console.error('[AI] Error:', error);
            throw error;
        }
    }

    async callGeminiAPI(prompt) {
        if (!this.apiKey) {
            // Demo mode - return simulated response
            return this.getDemoResponse(prompt);
        }

        try {
            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + this.apiKey, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Gemini API error: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                return data.candidates[0].content.parts[0].text;
            }

            throw new Error('Invalid response from Gemini API');

        } catch (error) {
            console.error('[AI] Gemini API error:', error);
            return this.getDemoResponse(prompt);
        }
    }

    buildPrompt(message, pageContext, additionalContext) {
        let prompt = '';

        // Add system context
        prompt += 'You are Luna AI, an intelligent browser assistant. ';
        prompt += 'You help users browse the web, search for information, and automate tasks.\n\n';

        // Add page context if available
        if (pageContext.url) {
            prompt += `Current page: ${pageContext.url}\n`;
        }
        if (pageContext.title) {
            prompt += `Page title: ${pageContext.title}\n`;
        }
        if (pageContext.content) {
            prompt += `Page content summary: ${pageContext.content.substring(0, 500)}...\n`;
        }

        // Add conversation history (last 5 messages)
        const recentHistory = this.conversationHistory.slice(-5);
        if (recentHistory.length > 0) {
            prompt += '\nRecent conversation:\n';
            recentHistory.forEach(msg => {
                prompt += `${msg.role}: ${msg.content}\n`;
            });
        }

        // Add user message
        prompt += `\nUser: ${message}\n`;
        prompt += 'Assistant: ';

        return prompt;
    }

    async getPageContext() {
        try {
            // Get current page info from bridge
            const tab = await window.lunaBridge.getActiveTab();
            const content = await window.lunaBridge.getPageContent();

            return {
                url: tab?.url || '',
                title: tab?.title || '',
                content: content || ''
            };
        } catch (error) {
            console.error('[AI] Error getting page context:', error);
            return {};
        }
    }

    getDemoResponse(prompt) {
        // Simulate AI responses for demo mode
        const lowerPrompt = prompt.toLowerCase();

        if (lowerPrompt.includes('summarize')) {
            return 'I can help you summarize this page. In the full version with Gemini API, I would analyze the page content and provide a concise summary of the key points.';
        }

        if (lowerPrompt.includes('search') || lowerPrompt.includes('find')) {
            return 'I can help you search for that. Let me open a search for you.';
        }

        if (lowerPrompt.includes('automate') || lowerPrompt.includes('click') || lowerPrompt.includes('fill')) {
            return 'I can help automate that task. In the full version, I would break down the steps and execute them for you.';
        }

        if (lowerPrompt.includes('explain')) {
            return 'I can explain that for you. With Gemini API connected, I would provide a detailed explanation based on the page content and your question.';
        }

        return 'I understand your request. To enable full AI capabilities, please add your Gemini API key in settings. For now, I can still help with basic browsing and navigation.';
    }

    // Quick action handlers
    async summarizePage() {
        const pageContext = await this.getPageContext();
        return this.sendMessage(`Please summarize this page: ${pageContext.title}`);
    }

    async explainPage() {
        const pageContext = await this.getPageContext();
        return this.sendMessage(`Please explain what this page is about: ${pageContext.title}`);
    }

    async searchWeb(query) {
        return this.sendMessage(`Search the web for: ${query}`);
    }

    // Clear conversation history
    clearHistory() {
        this.conversationHistory = [];
        console.log('[AI] Conversation history cleared');
    }

    // Set API key
    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('gemini_api_key', key);
        console.log('[AI] API key updated');
    }
}

// Create global AI instance
window.lunaAI = new LunaAI();
console.log('[AI] Luna AI ready');
