// Luna Space - Automation Overlay System
// Visual feedback for AI automation actions

class LunaAutomation {
    constructor() {
        this.isActive = false;
        this.currentSteps = [];
        this.overlay = null;
        this.init();
    }

    init() {
        console.log('[Automation] Initializing automation system...');
        this.overlay = document.getElementById('automationOverlay');
        this.statusElement = document.getElementById('automationStatus');
        this.actionsContainer = document.getElementById('automationActions');
    }

    // Show automation overlay
    show(message = 'AI is working...') {
        if (!this.overlay) return;
        
        this.isActive = true;
        this.overlay.style.display = 'flex';
        this.statusElement.textContent = message;
        this.actionsContainer.innerHTML = '';
        this.currentSteps = [];
        
        console.log('[Automation] Overlay shown:', message);
    }

    // Hide automation overlay
    hide() {
        if (!this.overlay) return;
        
        this.isActive = false;
        this.overlay.style.display = 'none';
        this.currentSteps = [];
        
        console.log('[Automation] Overlay hidden');
    }

    // Add automation step
    addStep(description, status = 'pending') {
        const step = {
            description,
            status,
            timestamp: Date.now()
        };

        this.currentSteps.push(step);
        this.renderSteps();
        
        console.log('[Automation] Step added:', description, status);
    }

    // Update step status
    updateStep(index, status, description = null) {
        if (index >= 0 && index < this.currentSteps.length) {
            this.currentSteps[index].status = status;
            if (description) {
                this.currentSteps[index].description = description;
            }
            this.renderSteps();
            
            console.log('[Automation] Step updated:', index, status);
        }
    }

    // Render automation steps
    renderSteps() {
        if (!this.actionsContainer) return;

        this.actionsContainer.innerHTML = '';

        this.currentSteps.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = 'automation-action';
            
            let icon = '⏳';
            let color = '#666';
            
            switch (step.status) {
                case 'running':
                    icon = '▶️';
                    color = '#6366f1';
                    break;
                case 'completed':
                    icon = '✅';
                    color = '#10b981';
                    break;
                case 'error':
                    icon = '❌';
                    color = '#ef4444';
                    break;
            }

            stepElement.innerHTML = `
                <span style="color: ${color}; margin-right: 8px;">${icon}</span>
                <span>${step.description}</span>
            `;

            this.actionsContainer.appendChild(stepElement);
        });
    }

    // Execute automation workflow
    async executeWorkflow(steps) {
        this.show('Executing automation...');

        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            this.addStep(step.description, 'pending');
            
            try {
                this.updateStep(i, 'running');
                await this.executeStep(step);
                this.updateStep(i, 'completed');
                
                // Wait between steps
                await this.delay(500);
                
            } catch (error) {
                this.updateStep(i, 'error', `${step.description} (Failed)`);
                console.error('[Automation] Step failed:', error);
                break;
            }
        }

        // Hide overlay after completion
        await this.delay(2000);
        this.hide();
    }

    // Execute individual step
    async executeStep(step) {
        console.log('[Automation] Executing step:', step);

        switch (step.action) {
            case 'navigate':
                await window.lunaBridge.navigate(step.url);
                break;

            case 'click':
                await window.lunaBridge.clickElement(step.selector);
                this.showClickAnimation(step.selector);
                break;

            case 'type':
                await window.lunaBridge.typeText(step.selector, step.text);
                this.showTypeAnimation(step.selector, step.text);
                break;

            case 'scroll':
                await window.lunaBridge.scrollTo(step.x || 0, step.y || 0);
                break;

            case 'wait':
                await this.delay(step.duration || 1000);
                break;

            case 'extract':
                // Extract data from page
                const data = await window.lunaBridge.executeScript(step.script);
                step.result = data;
                break;

            default:
                console.warn('[Automation] Unknown action:', step.action);
        }
    }

    // Visual animations for actions
    showClickAnimation(selector) {
        // In full implementation, this would show a visual click indicator
        console.log('[Automation] Click animation:', selector);
    }

    showTypeAnimation(selector, text) {
        // In full implementation, this would show typing animation
        console.log('[Automation] Type animation:', selector, text);
    }

    // Utility: delay
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Demo automation examples
    async demoSearchAmazon(query) {
        const steps = [
            {
                action: 'navigate',
                url: 'https://www.amazon.com',
                description: 'Opening Amazon.com'
            },
            {
                action: 'wait',
                duration: 2000,
                description: 'Waiting for page to load'
            },
            {
                action: 'type',
                selector: '#twotabsearchtextbox',
                text: query,
                description: `Typing "${query}" in search box`
            },
            {
                action: 'click',
                selector: '#nav-search-submit-button',
                description: 'Clicking search button'
            },
            {
                action: 'wait',
                duration: 2000,
                description: 'Waiting for results'
            }
        ];

        await this.executeWorkflow(steps);
    }

    async demoFillForm(data) {
        const steps = [
            {
                action: 'type',
                selector: '#name',
                text: data.name,
                description: 'Filling name field'
            },
            {
                action: 'type',
                selector: '#email',
                text: data.email,
                description: 'Filling email field'
            },
            {
                action: 'click',
                selector: '#submit',
                description: 'Submitting form'
            }
        ];

        await this.executeWorkflow(steps);
    }
}

// Create global automation instance
window.lunaAutomation = new LunaAutomation();
console.log('[Automation] Luna Automation ready');
