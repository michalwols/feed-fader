// Shared FeedFader base class for all platforms

class FeedFader {
  constructor(config) {
    this.config = config;
    this.newSeenUrls = new Set();
    this.hiddenUrls = new Set();
    this.keywords = [];
    this.pendingSemanticCheck = new Map(); // Items waiting for semantic check
    this.init();
  }

  async init() {
    // Load keywords and hidden items from storage
    await this.loadKeywords();
    await this.loadHiddenItems();

    // Clean up old entries periodically (older than 7 days)
    this.cleanupOldEntries(7);

    // Process feed after delay
    setTimeout(() => {
      this.processInitialFeed();
    }, this.config.initialDelay || 300);

    // Set up mutation observer
    const observer = new MutationObserver((mutations) => {
      this.handleNewItems(mutations);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  async loadKeywords() {
    try {
      const result = await chrome.storage.sync.get(['filteredKeywords']);
      this.keywords = result.filteredKeywords || [];
    } catch (error) {
      console.error('Error loading keywords:', error);
      this.keywords = [];
    }
  }

  async loadHiddenItems() {
    // Load hidden items from localStorage with a platform-specific prefix
    const prefix = `hidden_${this.config.storagePrefix || 'item'}_`;
    const hiddenItems = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        const itemId = key.substring(prefix.length);
        hiddenItems.push(itemId);
      }
    }

    this.hiddenUrls = new Set(hiddenItems);
  }

  processInitialFeed() {
    const items = document.querySelectorAll(this.config.itemSelector);
    this.processItems(items);
  }

  getTextContent(item) {
    // Platform-specific text extraction
    if (this.config.getTextContent) {
      return this.config.getTextContent(item);
    }
    return item.textContent || '';
  }

  shouldFilterByKeyword(text) {
    if (this.keywords.length === 0) return false;

    const lowerText = text.toLowerCase();
    return this.keywords.some(keyword =>
      lowerText.includes(keyword.toLowerCase())
    );
  }

  processItems(items) {
    const itemsForSemanticCheck = [];

    for (const item of items) {
      const url = this.config.getIdentifier(item);
      if (!url) continue;

      // Check if hidden first - this takes priority
      if (this.hiddenUrls.has(url)) {
        item.style.display = 'none';

        // Call platform-specific hide callback if provided
        if (this.config.onHideItem) {
          this.config.onHideItem(item);
        }
        continue;
      }

      // Check for keyword filtering
      const text = this.getTextContent(item);
      if (this.shouldFilterByKeyword(text)) {
        item.style.display = 'none';
        continue;
      }

      // Queue for semantic check if enabled
      if (typeof semanticFilter !== 'undefined' && semanticFilter.enabled) {
        itemsForSemanticCheck.push({ item, text, url });
      }

      // Check if already seen
      if (localStorage.getItem(url)) {
        if (!this.newSeenUrls.has(url)) {
          item.classList.add(this.config.seenClass);
        }
      } else {
        this.newSeenUrls.add(url);
        localStorage.setItem(url, Date.now() / 1000);
      }
    }

    // Process semantic filtering asynchronously
    if (itemsForSemanticCheck.length > 0) {
      this.processSemanticFiltering(itemsForSemanticCheck);
    }
  }

  async processSemanticFiltering(items) {
    if (typeof semanticFilter === 'undefined') return;

    for (const { item, text, url } of items) {
      // Skip if already hidden
      if (item.style.display === 'none') continue;

      try {
        const shouldHide = await semanticFilter.shouldFilter(text);
        if (shouldHide) {
          item.style.display = 'none';
          console.log(`[FeedFader] Semantically filtered: ${url}`);
        }
      } catch (error) {
        console.error('[FeedFader] Semantic filter error:', error);
      }
    }
  }

  handleNewItems(mutations) {
    const items = [];
    for (let mutation of mutations) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            items.push(...node.querySelectorAll(this.config.itemSelector));
          }
        });
      }
    }
    if (items.length > 0) {
      this.processItems(items);
    }
  }

  hideItem(item) {
    const url = this.config.getIdentifier(item);
    if (url) {
      this.hiddenUrls.add(url);
      item.style.display = 'none';

      // Persist to localStorage
      const prefix = `hidden_${this.config.storagePrefix || 'item'}_`;
      localStorage.setItem(prefix + url, Date.now() / 1000);
    }
  }

  cleanupOldEntries(maxAgeDays) {
    // Clean up entries older than maxAgeDays
    const cutoffTime = Date.now() / 1000 - (maxAgeDays * 24 * 60 * 60);
    const storagePrefix = this.config.storagePrefix || 'item';
    const keysToRemove = [];

    // Find old entries
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      // Check both seen items and hidden items
      const isSeenItem = !key.startsWith('hidden_') && !key.startsWith('filtered');
      const isHiddenItem = key.startsWith(`hidden_${storagePrefix}_`);

      if (isSeenItem || isHiddenItem) {
        const timestamp = parseFloat(localStorage.getItem(key));
        if (!isNaN(timestamp) && timestamp < cutoffTime) {
          keysToRemove.push(key);
        }
      }
    }

    // Remove old entries
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      // Also remove from hiddenUrls if it's a hidden item
      const hiddenPrefix = `hidden_${storagePrefix}_`;
      if (key.startsWith(hiddenPrefix)) {
        const itemId = key.substring(hiddenPrefix.length);
        this.hiddenUrls.delete(itemId);
      }
    });

    if (keysToRemove.length > 0) {
      console.log(`[FeedFader] Cleaned up ${keysToRemove.length} old entries (older than ${maxAgeDays} days)`);
    }
  }
}
