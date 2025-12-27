// Options page logic

let keywords = [];
let semanticFilters = [];
let semanticEnabled = false;
let semanticThreshold = 0.5;

// Load keywords from storage
async function loadKeywords() {
  try {
    const result = await chrome.storage.sync.get(['filteredKeywords']);
    keywords = result.filteredKeywords || [];
    renderKeywords();
  } catch (error) {
    showStatus('Error loading keywords: ' + error.message, 'error');
  }
}

// Load semantic filters from storage
async function loadSemanticFilters() {
  try {
    const result = await chrome.storage.sync.get([
      'semanticFilters',
      'semanticEnabled',
      'semanticThreshold'
    ]);
    semanticFilters = result.semanticFilters || [];
    semanticEnabled = result.semanticEnabled || false;
    semanticThreshold = result.semanticThreshold ?? 0.5;

    // Update UI
    document.getElementById('semanticEnabled').checked = semanticEnabled;
    document.getElementById('semanticThreshold').value = semanticThreshold;
    document.getElementById('thresholdValue').textContent = semanticThreshold.toFixed(2);
    document.getElementById('semanticOptions').style.display = semanticEnabled ? 'block' : 'none';

    renderSemanticFilters();
  } catch (error) {
    showSemanticStatus('Error loading semantic filters: ' + error.message, 'error');
  }
}

// Save keywords to storage
async function saveKeywords() {
  try {
    await chrome.storage.sync.set({ filteredKeywords: keywords });
    showStatus('Keywords saved successfully!', 'success');
  } catch (error) {
    showStatus('Error saving keywords: ' + error.message, 'error');
  }
}

// Render keywords list
function renderKeywords() {
  const list = document.getElementById('keywordsList');
  const emptyState = document.getElementById('emptyState');

  list.innerHTML = '';

  if (keywords.length === 0) {
    emptyState.style.display = 'block';
    list.style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    list.style.display = 'block';

    keywords.forEach((keyword, index) => {
      const li = document.createElement('li');

      const span = document.createElement('span');
      span.className = 'keyword-text';
      span.textContent = keyword;

      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove';
      removeBtn.textContent = 'Remove';
      removeBtn.onclick = () => removeKeyword(index);

      li.appendChild(span);
      li.appendChild(removeBtn);
      list.appendChild(li);
    });
  }
}

// Add keyword
function addKeyword() {
  const input = document.getElementById('keywordInput');
  const keyword = input.value.trim();

  if (!keyword) {
    showStatus('Please enter a keyword', 'error');
    return;
  }

  if (keywords.includes(keyword)) {
    showStatus('Keyword already exists', 'error');
    return;
  }

  keywords.push(keyword);
  input.value = '';
  saveKeywords();
  renderKeywords();
}

// Remove keyword
function removeKeyword(index) {
  keywords.splice(index, 1);
  saveKeywords();
  renderKeywords();
}

// Show status message
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';

  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}

// ============== Semantic Filter Functions ==============

// Save semantic settings
async function saveSemanticSettings() {
  try {
    await chrome.storage.sync.set({
      semanticFilters: semanticFilters,
      semanticEnabled: semanticEnabled,
      semanticThreshold: semanticThreshold
    });
    showSemanticStatus('Settings saved!', 'success');
  } catch (error) {
    showSemanticStatus('Error saving settings: ' + error.message, 'error');
  }
}

// Render semantic filters list
function renderSemanticFilters() {
  const list = document.getElementById('semanticFiltersList');
  const emptyState = document.getElementById('semanticEmptyState');

  list.innerHTML = '';

  if (semanticFilters.length === 0) {
    emptyState.style.display = 'block';
    list.style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    list.style.display = 'block';

    semanticFilters.forEach((filter, index) => {
      const div = document.createElement('div');
      div.className = 'filter-item';

      const content = document.createElement('div');
      content.className = 'filter-content';

      const desc = document.createElement('div');
      desc.className = 'filter-description';
      desc.textContent = filter.description;

      const threshold = document.createElement('div');
      threshold.className = 'filter-threshold';
      threshold.textContent = `Threshold: ${(filter.threshold ?? semanticThreshold).toFixed(2)}`;

      content.appendChild(desc);
      content.appendChild(threshold);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove';
      removeBtn.textContent = 'Remove';
      removeBtn.onclick = () => removeSemanticFilter(index);

      div.appendChild(content);
      div.appendChild(removeBtn);
      list.appendChild(div);
    });
  }
}

// Add semantic filter
function addSemanticFilter() {
  const input = document.getElementById('semanticFilterInput');
  const description = input.value.trim();

  if (!description) {
    showSemanticStatus('Please enter a filter description', 'error');
    return;
  }

  // Check for duplicates
  if (semanticFilters.some(f => f.description.toLowerCase() === description.toLowerCase())) {
    showSemanticStatus('This filter already exists', 'error');
    return;
  }

  semanticFilters.push({
    description: description,
    threshold: semanticThreshold // Use current threshold as default for this filter
  });

  input.value = '';
  saveSemanticSettings();
  renderSemanticFilters();
}

// Remove semantic filter
function removeSemanticFilter(index) {
  semanticFilters.splice(index, 1);
  saveSemanticSettings();
  renderSemanticFilters();
}

// Show semantic status message
function showSemanticStatus(message, type) {
  const status = document.getElementById('semanticStatus');
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';

  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}

// Toggle semantic filtering
function toggleSemanticEnabled() {
  semanticEnabled = document.getElementById('semanticEnabled').checked;
  document.getElementById('semanticOptions').style.display = semanticEnabled ? 'block' : 'none';
  saveSemanticSettings();
}

// Update threshold
function updateThreshold() {
  const slider = document.getElementById('semanticThreshold');
  semanticThreshold = parseFloat(slider.value);
  document.getElementById('thresholdValue').textContent = semanticThreshold.toFixed(2);
}

// Save threshold on change (debounced)
let thresholdTimeout = null;
function saveThreshold() {
  clearTimeout(thresholdTimeout);
  thresholdTimeout = setTimeout(() => {
    saveSemanticSettings();
  }, 500);
}

// ============== Event Listeners ==============

// Keyword event listeners
document.getElementById('addKeyword').addEventListener('click', addKeyword);
document.getElementById('keywordInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addKeyword();
  }
});

// Semantic filter event listeners
document.getElementById('semanticEnabled').addEventListener('change', toggleSemanticEnabled);
document.getElementById('addSemanticFilter').addEventListener('click', addSemanticFilter);
document.getElementById('semanticFilterInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    addSemanticFilter();
  }
});
document.getElementById('semanticThreshold').addEventListener('input', updateThreshold);
document.getElementById('semanticThreshold').addEventListener('change', saveThreshold);

// Load all settings on page load
loadKeywords();
loadSemanticFilters();
