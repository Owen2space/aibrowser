// Automation Management
class AutomationManager {
    constructor() {
        this.panel = document.getElementById('automationPanel');
        this.taskInput = document.getElementById('automationTask');
        this.status = document.getElementById('automationStatus');
        this.startBtn = document.getElementById('automationStart');
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startAutomation());

        document.getElementById('automationBtn').addEventListener('click', () => {
            this.show();
        });

        this.panel.querySelector('.close-panel').addEventListener('click', () => {
            this.hide();
        });
    }

    show() {
        this.panel.style.display = 'flex';
        this.taskInput.focus();
    }

    hide() {
        this.panel.style.display = 'none';
    }

    async startAutomation() {
        const task = this.taskInput.value.trim();
        if (!task) return;

        this.status.innerHTML = '<div class="loading">Starting automation...</div>';
        this.startBtn.disabled = true;

        try {
            const response = await window.bridge.aiAutomation(task);
            this.displayStatus(response);
        } catch (error) {
            this.status.innerHTML = `<div class="error">Error: ${error.message}</div>`;
        } finally {
            this.startBtn.disabled = false;
        }
    }

    displayStatus(response) {
        if (!response) {
            this.status.innerHTML = '<div class="error">No response from automation</div>';
            return;
        }

        let html = '<div class="automation-result">';
        html += `<h3>Status: ${response.status || 'Running'}</h3>`;
        
        if (response.steps && response.steps.length > 0) {
            html += '<div class="automation-steps">';
            html += '<h4>Steps:</h4>';
            html += '<ol>';
            response.steps.forEach(step => {
                html += `<li>${step}</li>`;
            });
            html += '</ol>';
            html += '</div>';
        }

        if (response.message) {
            html += `<p>${response.message}</p>`;
        }

        html += '</div>';
        this.status.innerHTML = html;
    }
}

window.automationManager = new AutomationManager();
