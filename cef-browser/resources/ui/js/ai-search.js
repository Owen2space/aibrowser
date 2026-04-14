// AI Search Management
class AISearchManager {
    constructor() {
        this.panel = document.getElementById('aiSearchPanel');
        this.input = document.getElementById('aiSearchInput');
        this.results = document.getElementById('aiSearchResults');
        this.submitBtn = document.getElementById('aiSearchSubmit');
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.submitBtn.addEventListener('click', () => this.search());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.search();
            }
        });

        document.getElementById('aiSearchBtn').addEventListener('click', () => {
            this.show();
        });

        this.panel.querySelector('.close-panel').addEventListener('click', () => {
            this.hide();
        });
    }

    show() {
        this.panel.style.display = 'flex';
        this.input.focus();
    }

    hide() {
        this.panel.style.display = 'none';
    }

    async search() {
        const query = this.input.value.trim();
        if (!query) return;

        this.results.innerHTML = '<div class="loading">Searching with AI...</div>';

        try {
            const response = await window.bridge.aiSearch(query);
            this.displayResults(response);
        } catch (error) {
            this.results.innerHTML = `<div class="error">Error: ${error.message}</div>`;
        }
    }

    displayResults(response) {
        if (!response || !response.results) {
            this.results.innerHTML = '<div class="no-results">No results found</div>';
            return;
        }

        let html = '<div class="ai-answer">';
        html += `<h3>AI Answer</h3>`;
        html += `<p>${response.answer || 'Processing...'}</p>`;
        html += '</div>';

        if (response.results && response.results.length > 0) {
            html += '<div class="search-results">';
            html += '<h3>Sources</h3>';
            response.results.forEach(result => {
                html += `
                    <div class="search-result">
                        <h4><a href="${result.url}" target="_blank">${result.title}</a></h4>
                        <p>${result.snippet}</p>
                        <span class="result-url">${result.url}</span>
                    </div>
                `;
            });
            html += '</div>';
        }

        this.results.innerHTML = html;
    }
}

window.aiSearchManager = new AISearchManager();
