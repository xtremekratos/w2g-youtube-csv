# W2G Playlist Exporter & Importer Guide

I have fixed the issue where the Import button was "doing nothing." The extension now features a more robust design and a new "Copy" fallback.

## Features

### 1. Export from Watch2Gether
- **Usage**: On a Watch2Gether room, open the extension and click **Export to CSV**.
- **Result**: Downloads a CSV file named after your playlist.

### 2. Restore to YouTube (Import)
- **Usage**: 
    1. Click **Import** and select your CSV file.
    2. YouTube will open a special "Untitled List".
    3. **Action Required**: Click the **Save (+)** icon in the playlist panel (usually at the top right) to save these videos to your own account.
    4. If Save is not available, add a video to the queue and it will turn into a queue list and then you can save it.

### 3. Copy Links (Fallback)
- **Usage**: Click **Copy** and select your CSV file to copy all YouTube URLs to your clipboard.
- **Why?**: Use this if the YouTube "Save" icon is missing or if you want to use another tool to manage your links.

## How to Apply Changes
1. Go to `chrome://extensions/`.
2. Click the **Reload** icon on the **W2G YouTube Playlist Exporter** card.
3. Open a room and try the buttons!
