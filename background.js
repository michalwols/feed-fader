// Background service worker for semantic filtering
// Handles model loading and inference to avoid CSP issues in content scripts

let model = null;
let tokenizer = null;
let isLoading = false;
let loadPromise = null;
let pipeline = null;
let env = null;

const MODEL_ID = 'Xenova/ms-marco-MiniLM-L-6-v2';

// Import Transformers.js dynamically
async function loadTransformers() {
  if (pipeline) return true;

  try {
    // Use dynamic import in service worker
    const transformers = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.0');
    pipeline = transformers.pipeline;
    env = transformers.env;

    // Configure for browser environment
    env.allowLocalModels = false;
    env.useBrowserCache = true;

    console.log('[SemanticFilter] Transformers.js loaded in background');
    return true;
  } catch (error) {
    console.error('[SemanticFilter] Failed to load Transformers.js:', error);
    return false;
  }
}

// Initialize the model
async function initModel() {
  if (model) return true;
  if (isLoading) return loadPromise;

  isLoading = true;
  loadPromise = (async () => {
    try {
      const loaded = await loadTransformers();
      if (!loaded) {
        throw new Error('Failed to load Transformers.js');
      }

      console.log('[SemanticFilter] Loading cross-encoder model...');

      // Create text-classification pipeline for cross-encoder
      model = await pipeline('text-classification', MODEL_ID, {
        quantized: true,
      });

      console.log('[SemanticFilter] Model loaded successfully');
      isLoading = false;
      return true;
    } catch (error) {
      console.error('[SemanticFilter] Error loading model:', error);
      isLoading = false;
      return false;
    }
  })();

  return loadPromise;
}

// Score relevance between query and document
async function scoreRelevance(query, document) {
  if (!model) {
    const loaded = await initModel();
    if (!loaded) return 0;
  }

  try {
    // Cross-encoders expect query and document as a pair
    const result = await model(`${query} [SEP] ${document}`, {
      truncation: true,
      max_length: 512,
    });

    const score = result[0]?.score ?? 0;
    // Convert to 0-1 range using sigmoid
    const normalizedScore = 1 / (1 + Math.exp(-score));
    return normalizedScore;
  } catch (error) {
    console.error('[SemanticFilter] Error scoring:', error);
    return 0;
  }
}

// Check if text should be filtered based on semantic filters
async function shouldFilter(text, filters, defaultThreshold) {
  if (!filters || filters.length === 0) {
    return { shouldFilter: false, matchedFilter: null, score: 0 };
  }

  for (const filter of filters) {
    const score = await scoreRelevance(filter.description, text);
    const threshold = filter.threshold ?? defaultThreshold ?? 0.5;

    if (score >= threshold) {
      return {
        shouldFilter: true,
        matchedFilter: filter.description,
        score: score
      };
    }
  }

  return { shouldFilter: false, matchedFilter: null, score: 0 };
}

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SEMANTIC_FILTER_CHECK') {
    const { text, filters, threshold } = message;

    shouldFilter(text, filters, threshold)
      .then(result => sendResponse(result))
      .catch(error => {
        console.error('[SemanticFilter] Error:', error);
        sendResponse({ shouldFilter: false, error: error.message });
      });

    // Return true to indicate async response
    return true;
  }

  if (message.type === 'SEMANTIC_INIT_MODEL') {
    initModel()
      .then(success => sendResponse({ success }))
      .catch(error => {
        console.error('[SemanticFilter] Init error:', error);
        sendResponse({ success: false, error: error.message });
      });

    return true;
  }

  if (message.type === 'SEMANTIC_GET_STATUS') {
    sendResponse({
      modelLoaded: !!model,
      isLoading: isLoading
    });
    return false;
  }
});

// Listen for storage changes to pre-load model when enabled
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.semanticEnabled) {
    if (changes.semanticEnabled.newValue && !model) {
      console.log('[SemanticFilter] Pre-loading model...');
      initModel();
    }
  }
});

// Check if we should pre-load model on startup
chrome.storage.sync.get(['semanticEnabled'], (result) => {
  if (result.semanticEnabled) {
    console.log('[SemanticFilter] Semantic filtering enabled, pre-loading model...');
    initModel();
  }
});

console.log('[SemanticFilter] Background service worker initialized');
