// Main Application Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('Luna Space Browser UI Loaded');

    // Initialize first tab
    window.tabManager.createTab('about:blank');

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
        window.themeManager.toggle();
    });

    // Home search
    const homeSearch = document.getElementById('homeSearch');
    const homeSearchBtn = document.getElementById('homeSearchBtn');

    const performHomeSearch = () => {
        const query = homeSearch.value.trim();
        if (query) {
            window.navigationManager.navigate(query);
        }
    };

    homeSearchBtn.addEventListener('click', performHomeSearch);
    homeSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performHomeSearch();
        }
    });

    // AI Assist button
    document.getElementById('aiAssistBtn').addEventListener('click', () => {
        window.aiSearchManager.show();
        const urlBarValue = document.getElementById('urlBar').value;
        if (urlBarValue) {
            document.getElementById('aiSearchInput').value = urlBarValue;
        }
    });

    // Profile button
    document.getElementById('profileBtn').addEventListener('click', () => {
        const panel = document.getElementById('profilePanel');
        panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
    });

    // Home button
    document.getElementById('homeBtn').addEventListener('click', () => {
        document.getElementById('homePage').style.display = 'block';
        document.getElementById('urlBar').value = '';
    });

    console.log('All managers initialized');
});
