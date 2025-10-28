// Options page logic

let keywords = [];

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

// Event listeners
document.getElementById('addKeyword').addEventListener('click', addKeyword);
document.getElementById('keywordInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addKeyword();
  }
});

// Load keywords on page load
loadKeywords();
