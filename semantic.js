// Semantic content filtering - Content script interface
// Communicates with background service worker for ML inference

class SemanticFilter {
  constructor() {
    this.filters = [];
    this.threshold = 0.5;
    this.enabled = false;
    this.modelReady = false;
    this.pendingInit = false;
  }

  // Load configuration from storage
  async loadConfig() {
    try {
      const result = await chrome.storage.sync.get([
        'semanticFilters',
        'semanticThreshold',
        'semanticEnabled'
      ]);
      this.filters = result.semanticFilters || [];
      this.threshold = result.semanticThreshold ?? 0.5;
      this.enabled = result.semanticEnabled ?? false;

      // Pre-initialize model if enabled
      if (this.enabled && !this.modelReady && !this.pendingInit) {
        this.initModel();
      }

      return true;
    } catch (error) {
      console.error('[SemanticFilter] Error loading config:', error);
      return false;
    }
  }

  // Request model initialization from background
  async initModel() {
    if (this.pendingInit) return;
    this.pendingInit = true;

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SEMANTIC_INIT_MODEL'
      });

      this.modelReady = response?.success ?? false;
      this.pendingInit = false;

      if (this.modelReady) {
        console.log('[SemanticFilter] Model ready');
      }
    } catch (error) {
      console.error('[SemanticFilter] Error initializing model:', error);
      this.pendingInit = false;
    }
  }

  // Check if content matches any semantic filter
  async shouldFilter(text) {
    if (!this.enabled || this.filters.length === 0) {
      return false;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SEMANTIC_FILTER_CHECK',
        text: text,
        filters: this.filters,
        threshold: this.threshold
      });

      if (response?.shouldFilter) {
        console.log(`[SemanticFilter] Matched: "${response.matchedFilter}" (score: ${response.score?.toFixed(3)})`);
        return true;
      }

      return false;
    } catch (error) {
      console.error('[SemanticFilter] Error checking filter:', error);
      return false;
    }
  }

  // Get current status from background
  async getStatus() {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SEMANTIC_GET_STATUS'
      });

      return {
        enabled: this.enabled,
        modelLoaded: response?.modelLoaded ?? false,
        isLoading: response?.isLoading ?? false,
        filterCount: this.filters.length,
        threshold: this.threshold,
      };
    } catch (error) {
      return {
        enabled: this.enabled,
        modelLoaded: false,
        isLoading: false,
        filterCount: this.filters.length,
        threshold: this.threshold,
        error: error.message
      };
    }
  }
}

// Global instance
const semanticFilter = new SemanticFilter();

// Listen for storage changes to update filters in real-time
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    if (changes.semanticFilters) {
      semanticFilter.filters = changes.semanticFilters.newValue || [];
    }
    if (changes.semanticThreshold) {
      semanticFilter.threshold = changes.semanticThreshold.newValue ?? 0.5;
    }
    if (changes.semanticEnabled) {
      semanticFilter.enabled = changes.semanticEnabled.newValue ?? false;
      // Request model initialization if enabled
      if (semanticFilter.enabled && !semanticFilter.modelReady) {
        semanticFilter.initModel();
      }
    }
  }
});

// Initialize config
semanticFilter.loadConfig();
