// HackerNews specific implementation

let fader;

window.addEventListener('load', () => {
  fader = new FeedFader({
    itemSelector: 'tr.athing',
    seenClass: 'seen-story',
    initialDelay: 300,
    storagePrefix: 'hn',
    getIdentifier: (story) => {
      // HackerNews uses item IDs
      return story.id;
    },
    getTextContent: (story) => {
      // Get title and metadata text
      const titleLink = story.querySelector('.titleline > a');
      const title = titleLink?.textContent || '';

      // Get the next sibling row which contains metadata
      const metaRow = story.nextElementSibling;
      const metadata = metaRow?.textContent || '';

      return title + ' ' + metadata;
    },
    onHideItem: (story) => {
      // Also hide the metadata rows (spacer and subtext rows)
      hideMetadataRows(story);
    }
  });

  // Override default hide behavior
  setupHideButtonInterception();
});

function hideMetadataRows(storyElement) {
  // Hide all rows after the story until we hit another story
  let nextRow = storyElement.nextElementSibling;
  while (nextRow && !nextRow.classList.contains('athing')) {
    nextRow.style.display = 'none';
    nextRow = nextRow.nextElementSibling;
  }
}

function setupHideButtonInterception() {
  // HackerNews hide links - intercept at capture phase to prevent navigation
  document.addEventListener('click', (e) => {
    const target = e.target;

    // Check if this is a hide link (HN uses 'clicky' class and 'hide' text)
    const isHideLink = (target.classList?.contains('clicky') &&
                        target.textContent?.trim() === 'hide' &&
                        target.tagName === 'A') ||
                       (target.textContent?.trim() === 'hide' &&
                        target.tagName === 'A' &&
                        target.href?.includes('/hide'));

    if (isHideLink) {
      // IMMEDIATELY prevent default to stop navigation to HN server
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      // Find the story element (tr.athing)
      let storyElement = target.closest('tr.athing');

      // If not found, try going up from the parent row
      if (!storyElement) {
        const parentRow = target.closest('tr');
        if (parentRow) {
          // The hide link is in the subtext row, so previous sibling is the story
          let prevElement = parentRow.previousElementSibling;
          while (prevElement) {
            if (prevElement.classList?.contains('athing')) {
              storyElement = prevElement;
              break;
            }
            prevElement = prevElement.previousElementSibling;
          }
        }
      }

      if (storyElement && fader) {
        // Hide the story using our fader (this persists to localStorage)
        fader.hideItem(storyElement);

        // Also hide the metadata rows
        hideMetadataRows(storyElement);
      }

      return false;
    }
  }, true); // Use capture phase to intercept before HN's handlers
}
