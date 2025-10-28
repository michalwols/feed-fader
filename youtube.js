// YouTube specific implementation

let fader;

window.addEventListener('load', () => {
  fader = new FeedFader({
    itemSelector: 'ytd-video-renderer, ytd-grid-video-renderer, ytd-rich-item-renderer',
    seenClass: 'seen-video',
    initialDelay: 300,
    storagePrefix: 'youtube',
    getIdentifier: (video) => {
      // YouTube uses video IDs in the URL
      const link = video.querySelector('a#video-title-link, a#video-title');
      if (link) {
        const href = link.getAttribute('href');
        // Extract video ID from URL like /watch?v=VIDEO_ID
        const match = href?.match(/[?&]v=([^&]+)/);
        return match ? match[1] : href;
      }
      return null;
    },
    getTextContent: (video) => {
      // Get video title and metadata
      const title = video.querySelector('#video-title, #video-title-link')?.textContent?.trim() || '';
      const metadata = video.querySelector('#metadata-line, ytd-video-meta-block')?.textContent || '';
      const channel = video.querySelector('#channel-name, ytd-channel-name')?.textContent || '';

      return title + ' ' + channel + ' ' + metadata;
    }
  });

  setupHideButtonInterception();
});

function setupHideButtonInterception() {
  document.addEventListener('click', (e) => {
    const target = e.target;

    // Check for YouTube's three-dot menu items or hide/dismiss actions
    const menuItem = target.closest('ytd-menu-service-item-renderer') ||
                    target.closest('tp-yt-paper-item');

    if (menuItem) {
      const itemText = menuItem.textContent?.toLowerCase() || '';

      if (itemText.includes('not interested') ||
          itemText.includes('don\'t recommend') ||
          itemText.includes('hide')) {

        // Find the video element
        let videoElement = menuItem.closest('ytd-video-renderer') ||
                          menuItem.closest('ytd-grid-video-renderer') ||
                          menuItem.closest('ytd-rich-item-renderer');

        if (videoElement && fader) {
          e.preventDefault();
          e.stopPropagation();

          // Hide the video
          fader.hideItem(videoElement);

          // Close any open menu
          const menu = menuItem.closest('ytd-menu-popup-renderer') ||
                      menuItem.closest('tp-yt-iron-dropdown');
          if (menu) {
            menu.style.display = 'none';
          }
        }
      }
    }
  }, true);
}
