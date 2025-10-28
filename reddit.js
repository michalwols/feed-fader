// Reddit specific implementation

let fader;

window.addEventListener('load', () => {
  fader = new FeedFader({
    itemSelector: 'shreddit-post, [data-testid="post-container"]',
    seenClass: 'seen-post',
    initialDelay: 300,
    storagePrefix: 'reddit',
    getIdentifier: (post) => {
      // Try new Reddit first (shreddit-post)
      if (post.tagName === 'SHREDDIT-POST') {
        return post.getAttribute('id') ||
               post.getAttribute('post-id') ||
               post.getAttribute('permalink');
      }

      // Old Reddit fallback
      const permalink = post.getAttribute('data-permalink') ||
                       post.querySelector('a[data-click-id="timestamp"]')?.pathname ||
                       post.querySelector('[data-testid="post-title"]')?.closest('a')?.pathname;

      return permalink;
    },
    getTextContent: (post) => {
      // Get title and post content
      const title = post.querySelector('h3, [slot="title"], [data-testid="post-title"]')?.textContent || '';
      const content = post.querySelector('[slot="text-body"], [data-click-id="text"]')?.textContent || '';

      return title + ' ' + content;
    }
  });

  setupHideButtonInterception();
});

function setupHideButtonInterception() {
  document.addEventListener('click', (e) => {
    const target = e.target;

    // Check for hide button/menu item
    const isHideButton = target.textContent?.toLowerCase().includes('hide') &&
                        (target.tagName === 'BUTTON' ||
                         target.closest('button') ||
                         target.getAttribute('role') === 'menuitem');

    if (isHideButton) {
      // Find the post element
      let postElement = target.closest('shreddit-post') ||
                       target.closest('[data-testid="post-container"]') ||
                       target.closest('div[data-permalink]');

      if (postElement && fader) {
        e.preventDefault();
        e.stopPropagation();

        // Hide the post
        fader.hideItem(postElement);

        // Close any open menu
        const menu = target.closest('[role="menu"]');
        if (menu) {
          menu.style.display = 'none';
        }
      }
    }
  }, true);
}
