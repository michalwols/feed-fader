// X/Twitter specific implementation

let fader;

window.addEventListener('load', () => {
  fader = new FeedFader({
    itemSelector: '[data-testid="tweet"]',
    seenClass: 'seen-tweet',
    initialDelay: 300,
    storagePrefix: 'x',
    getIdentifier: (tweet) => {
      const timeElement = tweet.querySelector('time');
      return timeElement?.parentNode?.pathname;
    },
    getTextContent: (tweet) => {
      return tweet.textContent || '';
    }
  });

  // Add hide button functionality - intercept hide actions
  setupHideButtonInterception();
});

function setupHideButtonInterception() {
  // Monitor for hide button clicks
  document.addEventListener('click', (e) => {
    // X/Twitter uses various selectors for hide/dismiss actions
    const target = e.target.closest('[data-testid*="caret"]') ||
                   e.target.closest('[role="menuitem"]');

    if (!target) return;

    // Check if this is a hide/dismiss action
    const menuItemText = target.textContent?.toLowerCase() || '';
    if (menuItemText.includes('hide') ||
        menuItemText.includes('not interested') ||
        menuItemText.includes('show less')) {

      // Find the tweet element
      let tweetElement = target.closest('[data-testid="tweet"]');

      if (tweetElement && fader) {
        // Prevent the default action of loading a new tweet
        e.preventDefault();
        e.stopPropagation();

        // Hide the tweet using our fader
        fader.hideItem(tweetElement);

        // Close any open menu
        const menu = target.closest('[role="menu"]');
        if (menu) {
          menu.style.display = 'none';
        }
      }
    }
  }, true);
}
