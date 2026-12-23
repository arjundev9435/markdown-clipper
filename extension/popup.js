let activeTabId = null;
let currentExtract = null;

const el = {
  statusSection: document.getElementById('statusSection'),
  statusTitle: document.getElementById('statusTitle'),
  statusDesc: document.getElementById('statusDesc'),
  controlsSection: document.getElementById('controlsSection'),
  previewSection: document.getElementById('previewSection'),
  actionsSection: document.getElementById('actionsSection'),
  modeBadge: document.getElementById('modeBadge'),
  statsText: document.getElementById('statsText'),
  rescanBtn: document.getElementById('rescanBtn'),
  includeHeaderCheckbox: document.getElementById('includeHeaderCheckbox'),
  keepLinksCheckbox: document.getElementById('keepLinksCheckbox'),
  keepImagesCheckbox: document.getElementById('keepImagesCheckbox'),
  pageTitlePreview: document.getElementById('pageTitlePreview'),
  markdownOutput: document.getElementById('markdownOutput'),
  copyMarkdownBtn: document.getElementById('copyMarkdownBtn'),
  downloadMdBtn: document.getElementById('downloadMdBtn'),
  copyPlainBtn: document.getElementById('copyPlainBtn'),
  toast: document.getElementById('toast')
};

document.addEventListener('DOMContentLoaded', async () => {
  await loadPreferences();
  await extractActiveTab(true);
});

el.rescanBtn.addEventListener('click', () => extractActiveTab(true));
el.includeHeaderCheckbox.addEventListener('change', onOptionChange);
el.keepLinksCheckbox.addEventListener('change', onOptionChange);
el.keepImagesCheckbox.addEventListener('change', onOptionChange);

el.copyMarkdownBtn.addEventListener('click', async () => {
  if (!currentExtract?.markdown) return;
  await navigator.clipboard.writeText(currentExtract.markdown);
  showToast('Clean Markdown copied!');
});

el.downloadMdBtn.addEventListener('click', () => {
  if (!currentExtract?.markdown) return;
  const slug = (currentExtract.title || 'cleanclip-page')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || 'cleanclip-page';

  const blob = new Blob([currentExtract.markdown], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.md`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${slug}.md`);
});

el.copyPlainBtn.addEventListener('click', async () => {
  if (!currentExtract?.markdown) return;
  const plain = markdownToPlainText(currentExtract.markdown);
  await navigator.clipboard.writeText(plain);
  showToast('Plain text copied!');
});

async function loadPreferences() {
  const saved = await chrome.storage.local.get(['includeHeader', 'keepLinks', 'keepImages']);
  if (typeof saved.includeHeader === 'boolean') el.includeHeaderCheckbox.checked = saved.includeHeader;
  if (typeof saved.keepLinks === 'boolean') el.keepLinksCheckbox.checked = saved.keepLinks;
  if (typeof saved.keepImages === 'boolean') el.keepImagesCheckbox.checked = saved.keepImages;
}

async function onOptionChange() {
  await chrome.storage.local.set({
    includeHeader: el.includeHeaderCheckbox.checked,
    keepLinks: el.keepLinksCheckbox.checked,
    keepImages: el.keepImagesCheckbox.checked
  });
  await extractActiveTab(false);
}

function getOptions() {
  return {
    includeHeader: el.includeHeaderCheckbox.checked,
    keepLinks: el.keepLinksCheckbox.checked,
    keepImages: el.keepImagesCheckbox.checked
  };
}

async function extractActiveTab(injectFresh) {
  if (injectFresh) {
    showStatus('Reading page...', 'Stripping ads, menus, and sidebars locally.');
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      showStatus('No active tab', 'Switch to a webpage tab and try again.');
      return;
    }
    activeTabId = tab.id;

    if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:'))) {
      showStatus('System page', 'Open any article, blog, or docs page to clip clean Markdown.');
      return;
    }

    if (injectFresh) {
      await chrome.scripting.executeScript({
        target: { tabId: activeTabId },
        files: ['extractor.js']
      });
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: activeTabId },
      func: (opts) => (typeof window.__cleanClipExtract === 'function' ? window.__cleanClipExtract(opts) : null),
      args: [getOptions()]
    });

    currentExtract = results?.[0]?.result;
    if (!currentExtract || !currentExtract.markdown) {
      showStatus('No readable content found', 'Try highlighting the text you want, then click Rescan.');
      return;
    }

    el.modeBadge.textContent = currentExtract.mode;
    el.statsText.textContent = `${currentExtract.wordCount.toLocaleString()} words • ~${currentExtract.estTokens.toLocaleString()} tokens`;
    el.pageTitlePreview.textContent = currentExtract.title;
    el.pageTitlePreview.title = currentExtract.url;
    el.markdownOutput.value = currentExtract.markdown;

    el.statusSection.classList.add('hidden');
    el.controlsSection.classList.remove('hidden');
    el.previewSection.classList.remove('hidden');
    el.actionsSection.classList.remove('hidden');
  } catch (err) {
    showStatus('Cannot scan page', err.message);
  }
}

function showStatus(title, desc) {
  el.statusTitle.textContent = title;
  el.statusDesc.textContent = desc;
  el.statusSection.classList.remove('hidden');
  el.controlsSection.classList.add('hidden');
  el.previewSection.classList.add('hidden');
  el.actionsSection.classList.add('hidden');
}

function markdownToPlainText(md) {
  return md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`{3}[a-zA-Z0-9_+-]*\n?/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toast.classList.add('hidden');
  }, 2000);
}
