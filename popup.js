
// Mode state
let currentMode = 'import';

// Export Button Logic
const exportBtn = document.getElementById('export');
if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
        const statusDiv = document.getElementById('status');
        if (!statusDiv) return;

        exportBtn.disabled = true;
        statusDiv.textContent = 'Processing...';

        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab || !tab.id) {
                statusDiv.textContent = 'Error: No active tab found.';
                exportBtn.disabled = false;
                return;
            }

            // Inject content script
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
            }, () => {
                if (chrome.runtime.lastError) {
                    statusDiv.textContent = 'Error: ' + chrome.runtime.lastError.message;
                    exportBtn.disabled = false;
                } else {
                    statusDiv.textContent = 'Export started! Check your downloads.';
                    setTimeout(() => {
                        exportBtn.disabled = false;
                        statusDiv.textContent = '';
                    }, 3000);
                }
            });
        } catch (err) {
            statusDiv.textContent = 'Error: ' + err.message;
            exportBtn.disabled = false;
        }
    });
}

// Import/Copy Logic
const importBtn = document.getElementById('importBtn');
const copyBtn = document.getElementById('copyBtn');
const fileInput = document.getElementById('csvFile');
const statusDiv = document.getElementById('status');

// Helper to trigger file selection
const triggerFileSelect = (mode) => {
    currentMode = mode;
    if (fileInput) fileInput.click();
};

if (importBtn) {
    importBtn.addEventListener('click', () => triggerFileSelect('import'));
}

if (copyBtn) {
    copyBtn.addEventListener('click', () => triggerFileSelect('copy'));
}

if (fileInput) {
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (statusDiv) statusDiv.textContent = "Parsing...";

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            processCSV(text);
            // Allow re-selection
            e.target.value = '';
        };
        reader.onerror = () => {
            if (statusDiv) statusDiv.textContent = "Error reading file.";
        };
        reader.readAsText(file);
    });
}

function processCSV(csvText) {
    if (!statusDiv) return;

    try {
        const lines = csvText.split(/\r?\n/);
        const videoIds = [];

        lines.forEach((line, index) => {
            if (index === 0) return; // Skip header
            if (!line.trim()) return;

            // Header format: Index, Title, Video ID, URL
            const parts = line.split(',');
            if (parts.length < 3) return;

            // VideoID is 2nd to last column
            let vid = parts[parts.length - 2];
            vid = vid ? vid.replace(/"/g, '').trim() : "";

            // Validate: 11 characters, alphanumeric + -_
            if (vid && /^[a-zA-Z0-9_-]{11}$/.test(vid)) {
                videoIds.push(vid);
            }
        });

        if (videoIds.length === 0) {
            statusDiv.textContent = "No valid video IDs found.";
            return;
        }

        if (currentMode === 'copy') {
            const links = videoIds.map(id => `https://www.youtube.com/watch?v=${id}`).join('\n');
            navigator.clipboard.writeText(links).then(() => {
                statusDiv.textContent = `Copied ${videoIds.length} links to clipboard!`;
            }).catch(err => {
                statusDiv.textContent = "Failed to copy: " + err;
            });
            return;
        }

        // Import Mode
        const batchSize = 50;
        const batches = [];
        for (let i = 0; i < videoIds.length; i += batchSize) {
            batches.push(videoIds.slice(i, i + batchSize));
        }

        statusDiv.innerHTML = `Found ${videoIds.length} videos.<br>Opened ${batches.length} tab(s).<br>Click <b>Save (+)</b> on YouTube.`;

        batches.forEach((batch) => {
            const url = `https://www.youtube.com/watch_videos?video_ids=${batch.join(',')}`;
            chrome.tabs.create({ url: url });
        });

    } catch (e) {
        console.error(e);
        statusDiv.textContent = "Error parsing CSV content.";
    }
}
