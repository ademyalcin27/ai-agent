document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const releasesContainer = document.getElementById('releases-container');
    const errorMessage = document.getElementById('error-message');

    // Fetch and display release notes
    async function fetchReleases() {
        refreshBtn.classList.add('loading');
        errorMessage.classList.add('hidden');

        try {
            const response = await fetch('/api/releases');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            
            if (data.status === 'success') {
                renderReleases(data.releases);
            } else {
                throw new Error(data.message || 'Unknown error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            errorMessage.classList.remove('hidden');
        } finally {
            refreshBtn.classList.remove('loading');
        }
    }

    // Render release entries dynamically
    function renderReleases(releases) {
        if (!releases || releases.length === 0) {
            releasesContainer.innerHTML = '<div class="card"><p>No releases found.</p></div>';
            return;
        }

        releasesContainer.innerHTML = '';

        releases.forEach(release => {
            const card = document.createElement('article');
            card.className = 'card';
            
            // Format Date
            let formattedDate = release.updated;
            try {
                const dateObj = new Date(release.updated);
                formattedDate = dateObj.toLocaleDateString(undefined, { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                });
            } catch (e) {
                console.error(e);
            }

            // Create tweet content - simple summary
            // Remove HTML tags to extract clean text for Tweet
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = release.content;
            const textContent = tempDiv.textContent || tempDiv.innerText || "";
            const cleanText = textContent.replace(/\s+/g, ' ').trim();
            
            // Build a crisp preview for Twitter
            const tweetTitle = release.title.replace("BigQuery release notes:", "").trim();
            const tweetPreview = `${tweetTitle} (${formattedDate}): ${cleanText.substring(0, 160)}...`;
            const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetPreview)}&url=${encodeURIComponent(release.link || window.location.origin)}`;

            card.innerHTML = `
                <div class="card-header">
                    <h2 class="card-title">${release.title}</h2>
                    <time class="card-date" datetime="${release.updated}">${formattedDate}</time>
                </div>
                <div class="card-content">
                    ${release.content}
                </div>
                <a href="${tweetUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-twitter">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style="margin-right: 8px; vertical-align: middle;">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    Tweet this update
                </a>
            `;
            
            releasesContainer.appendChild(card);
        });
    }

    // Refresh listener
    refreshBtn.addEventListener('click', fetchReleases);

    // Initial Fetch
    fetchReleases();
});
