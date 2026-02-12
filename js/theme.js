// Apply theme immediately to prevent flash
(function () {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // Function to update icon
        const updateIcon = () => {
            const isDark = document.body.classList.contains('dark-mode');
            themeToggle.textContent = isDark ? '☀' : '🌙';
        };

        // Initialize state
        updateIcon();

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                const isDark = document.body.classList.contains('dark-mode');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');

                updateIcon();

                // Dispatch event for charts or other listeners
                window.dispatchEvent(new Event('themeChanged'));
            });
        }
    }
});
