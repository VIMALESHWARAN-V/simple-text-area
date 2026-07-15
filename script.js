document.addEventListener('DOMContentLoaded', () => {
    const messageInput = document.getElementById('message-input');
    const charCount = document.getElementById('char-count');
    const progressBar = document.getElementById('progress-bar');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const warningAlert = document.getElementById('warning-alert');
    const card = document.getElementById('editor-card');
    const counterDisplay = document.querySelector('.counter-display');

    const MAX_CHARS = 200;

    // Set initial limit display if not hardcoded
    const limitElement = document.querySelector('.count-limit');
    if (limitElement) {
        limitElement.textContent = `${MAX_CHARS} characters`;
    }

    function updateCounter() {
        const currentLength = messageInput.value.length;
        const remaining = MAX_CHARS - currentLength;

        // 1. Update text counter display
        charCount.textContent = currentLength;
        
        // Update the count separator/limit format to show remaining characters
        limitElement.innerHTML = `${MAX_CHARS} <span style="font-size: 0.8em; opacity: 0.6; margin-left: 4px;">(${remaining} remaining)</span>`;

        // 2. Update progress bar width and colors
        const percentage = (currentLength / MAX_CHARS) * 100;
        progressBar.style.width = `${percentage}%`;

        // Reset state classes
        progressBar.style.backgroundColor = '';
        counterDisplay.classList.remove('warning', 'danger');
        statusDot.className = 'status-dot';
        card.classList.remove('limit-exceeded');
        warningAlert.classList.remove('show');

        // Apply progressive colors based on threshold
        if (currentLength === 0) {
            statusText.textContent = 'Ready to type';
            progressBar.style.backgroundColor = 'var(--color-safe)';
        } else if (currentLength < MAX_CHARS * 0.7) {
            // Safe zone
            statusDot.classList.add('active');
            statusText.textContent = 'Typing...';
            progressBar.style.backgroundColor = 'var(--color-safe)';
        } else if (currentLength < MAX_CHARS) {
            // Warning zone (70% - 99%)
            statusDot.classList.add('warning');
            statusText.textContent = 'Approaching limit...';
            progressBar.style.backgroundColor = 'var(--color-warning)';
            counterDisplay.classList.add('warning');
        } else {
            // Danger / Full zone (100%)
            statusDot.classList.add('danger');
            statusText.textContent = 'Character limit reached';
            progressBar.style.backgroundColor = 'var(--color-danger)';
            counterDisplay.classList.add('danger');
            card.classList.add('limit-exceeded');
            warningAlert.classList.add('show');
        }
    }

    // Input event to track typing and updates in real-time
    messageInput.addEventListener('input', () => {
        // Fallback truncation in case pasting bypasses maxlength or keys trigger it
        if (messageInput.value.length > MAX_CHARS) {
            messageInput.value = messageInput.value.substring(0, MAX_CHARS);
        }
        updateCounter();
    });

    // Keydown event to block extra characters and play the shake animation
    messageInput.addEventListener('keydown', (e) => {
        const currentLength = messageInput.value.length;
        
        // List of control keys we must allow even when limit is reached
        const allowedKeys = [
            'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 
            'ArrowUp', 'ArrowDown', 'Tab', 'Home', 'End',
            'Enter', 'Escape'
        ];

        // Also allow keyboard shortcuts (Ctrl+A, Ctrl+C, Ctrl+V, Cmd+A, etc.)
        const isShortcut = e.ctrlKey || e.metaKey;

        if (currentLength >= MAX_CHARS && !allowedKeys.includes(e.key) && !isShortcut) {
            // Prevent default behavior (stops keypress from adding characters)
            e.preventDefault();
            
            // Trigger feedback animation (shake card)
            card.classList.remove('limit-exceeded');
            // Force a reflow/repaint to restart the CSS keyframe animation
            void card.offsetWidth;
            card.classList.add('limit-exceeded');
            
            // Show alert in case it was closed/hidden
            warningAlert.classList.add('show');
        }
    });

    // Initialize on load
    updateCounter();
});
