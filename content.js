(() => {
    // 1. Get Playlist Name
    let playlistName = "watch2gether_playlist"; // default
    try {
        // Try to find the selected option in the playlist dropdown
        const select = document.querySelector('select.w2g-select');
        if (select) {
            // Priority: selected option's text -> current value -> fallback
            const selectedOption = select.options[select.selectedIndex];
            if (selectedOption && selectedOption.text) {
                playlistName = selectedOption.text.trim();
            } else if (select.value) {
                // If it's just an ID, maybe try to find the option with that value
                const opt = select.querySelector(`option[value="${select.value}"]`);
                if (opt) playlistName = opt.text.trim();
            }
        } else {
            // Fallback: Check if there's a header or standard title
            const header = document.querySelector('.w2g-active-tab-title');
            if (header) playlistName = header.innerText.trim();
        }
    } catch (e) {
        console.warn("Could not extract playlist name, using default.", e);
    }

    // Sanitize filename
    const filename = (playlistName.replace(/[^a-z0-9 \-_]/gi, '').trim() || "w2g_playlist") + ".csv";

    // 2. Grab all YouTube playlist links
    // Selector based on user provided snippet: .mod-player is the container, and it contains the <a> link.
    const anchors = document.querySelectorAll('.mod-player a[href*="youtube.com/watch"], .mod-player a[href*="youtu.be/"]');

    if (!anchors.length) {
        alert("No YouTube links found in the playlist. Make sure the playlist is visible.");
        return;
    }

    const rows = [];
    rows.push(["Index", "Title", "Video ID", "URL"]);

    let index = 1;

    anchors.forEach(a => {
        let raw = a.getAttribute("href");

        // Normalize URL
        if (raw.startsWith("//")) {
            raw = "https:" + raw;
        }

        const title = a.innerText.trim();

        // Extract Video ID
        let videoId = "";
        try {
            const urlObj = new URL(raw);
            if (urlObj.hostname.includes("youtu.be")) {
                videoId = urlObj.pathname.slice(1);
            } else {
                videoId = urlObj.searchParams.get("v");
            }
        } catch (e) {
            // regex fallback
            const match = raw.match(/[?&]v=([^&]+)/);
            videoId = match ? match[1] : "";
        }

        // CSV handling: Escape quotes by doubling them
        const csvTitle = `"${title.replace(/"/g, '""')}"`;

        rows.push([
            index++,
            csvTitle,
            videoId,
            raw
        ]);
    });

    // 3. Convert to CSV
    const csvContent = rows.map(r => r.join(",")).join("\n");

    // 4. Download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link); // Required for Firefox sometimes
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    console.log(`Exported ${rows.length - 1} items to ${filename}`);
})();
