/**
 * CleanClip DOM-to-Markdown Extractor
 * Runs on-demand inside the active tab via chrome.scripting.executeScript.
 * Strips nav/ads/sidebars and converts main article or user selection to clean Markdown.
 */
(() => {
  const NOISE_SELECTOR = [
    'script', 'style', 'noscript', 'svg', 'iframe', 'template',
    'nav', 'footer', 'aside',
    '[role="navigation"]', '[role="banner"]', '[role="complementary"]', '[role="contentinfo"]',
    '.sidebar', '.nav', '.navbar', '.menu', '.footer', '.cookie', '.cookies',
    '.ad', '.ads', '.advert', '.advertisement', '.newsletter', '.social-share', '.share-buttons',
    '.comments', '#comments'
  ].join(', ');

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function cleanInline(text) {
    return (text || '').replace(/\u00A0/g, ' ').replace(/[ \t\r\n]+/g, ' ');
  }

  function findMainContainer() {
    const preferred = document.querySelector('article, main, [role="main"], .post-content, .article-content, .markdown-body');
    if (preferred && isVisible(preferred) && (preferred.innerText || '').trim().length > 150) {
      return preferred;
    }

    // Score block containers by paragraph text density
    let bestEl = document.body;
    let bestScore = 0;

    const candidates = document.querySelectorAll('main, article, section, div');
    for (const el of candidates) {
      if (!isVisible(el)) continue;
      if (el.closest('nav, header, footer, aside')) continue;

      const paragraphs = el.querySelectorAll('p');
      if (paragraphs.length < 2) continue;

      let pTextLen = 0;
      for (const p of paragraphs) {
        pTextLen += (p.innerText || '').trim().length;
      }
      const linkTextLen = Array.from(el.querySelectorAll('a')).reduce(
        (sum, a) => sum + (a.innerText || '').trim().length,
        0
      );

      const linkRatio = pTextLen > 0 ? linkTextLen / pTextLen : 1;
      const score = pTextLen * (1 - Math.min(0.8, linkRatio));
      if (score > bestScore) {
        bestScore = score;
        bestEl = el;
      }
    }

    return bestEl || document.body;
  }

  function cloneCleanRoot(sourceNode) {
    const clone = sourceNode.cloneNode(true);
    if (clone.nodeType === 1) {
      clone.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
    }
    return clone;
  }

  function getSelectionFragment() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const text = sel.toString().trim();
    if (text.length < 10) return null;

    const wrapper = document.createElement('div');
    for (let i = 0; i < sel.rangeCount; i++) {
      wrapper.appendChild(sel.getRangeAt(i).cloneContents());
    }
    return wrapper;
  }

  function convertTable(tableEl) {
    const rows = Array.from(tableEl.querySelectorAll('tr'))
      .map((tr) =>
        Array.from(tr.children)
          .filter((c) => c.tagName === 'TH' || c.tagName === 'TD')
          .map((c) => cleanInline(c.textContent).trim().replace(/\|/g, '\\|'))
      )
      .filter((r) => r.length > 0 && r.some(Boolean));

    if (rows.length === 0) return '';
    const colCount = Math.max(...rows.map((r) => r.length));
    const pad = (r) => {
      const copy = r.slice();
      while (copy.length < colCount) copy.push('');
      return copy;
    };

    const header = pad(rows[0]);
    const lines = [
      `| ${header.join(' | ')} |`,
      `| ${Array(colCount).fill('---').join(' | ')} |`
    ];
    for (let i = 1; i < rows.length; i++) {
      lines.push(`| ${pad(rows[i]).join(' | ')} |`);
    }
    return `\n\n${lines.join('\n')}\n\n`;
  }

  function nodeToMarkdown(node, opts, listDepth = 0) {
    if (!node) return '';
    if (node.nodeType === 3) {
      return cleanInline(node.nodeValue);
    }
    if (node.nodeType !== 1) return '';

    const tag = node.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'svg') {
      return '';
    }

    if (tag === 'br') return '  \n';
    if (tag === 'hr') return '\n\n---\n\n';

    if (tag === 'pre') {
      const codeEl = node.querySelector('code');
      const rawCode = (codeEl ? codeEl.textContent : node.textContent) || '';
      const cls = (codeEl?.className || node.className || '');
      const langMatch = cls.match(/(?:language-|lang-)([a-zA-Z0-9_+-]+)/);
      const lang = langMatch ? langMatch[1] : '';
      return `\n\n\`\`\`${lang}\n${rawCode.replace(/\n+$/, '')}\n\`\`\`\n\n`;
    }

    if (tag === 'code') {
      const txt = (node.textContent || '').trim();
      if (!txt) return '';
      return `\`${txt.replace(/`/g, '\\`')}\``;
    }

    if (tag === 'table') {
      return convertTable(node);
    }

    if (tag === 'img') {
      if (!opts.keepImages) return '';
      const alt = cleanInline(node.getAttribute('alt') || '').trim();
      const src = node.getAttribute('src') || '';
      if (!src) return '';
      const absUrl = toAbsoluteUrl(src);
      return `![${alt}](${absUrl})`;
    }

    const childrenText = Array.from(node.childNodes)
      .map((child) => nodeToMarkdown(child, opts, listDepth))
      .join('');

    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
      const level = parseInt(tag[1], 10);
      const content = childrenText.trim();
      return content ? `\n\n${'#'.repeat(level)} ${content}\n\n` : '';
    }

    if (tag === 'p') {
      const content = childrenText.trim();
      return content ? `\n\n${content}\n\n` : '';
    }

    if (tag === 'strong' || tag === 'b') {
      const content = childrenText.trim();
      return content ? ` **${content}** ` : '';
    }

    if (tag === 'em' || tag === 'i') {
      const content = childrenText.trim();
      return content ? ` *${content}* ` : '';
    }

    if (tag === 'del' || tag === 's') {
      const content = childrenText.trim();
      return content ? ` ~~${content}~~ ` : '';
    }

    if (tag === 'a') {
      const content = childrenText.trim();
      if (!content) return '';
      const href = node.getAttribute('href') || '';
      if (!opts.keepLinks || !href || href.startsWith('#') || href.startsWith('javascript:')) {
        return content;
      }
      return `[${content}](${toAbsoluteUrl(href)})`;
    }

    if (tag === 'blockquote') {
      const content = childrenText.trim();
      if (!content) return '';
      const quoted = content
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `\n\n${quoted}\n\n`;
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(node.children).filter((c) => c.tagName.toLowerCase() === 'li');
      const lines = items.map((li, idx) => {
        const inner = Array.from(li.childNodes)
          .map((child) => nodeToMarkdown(child, opts, listDepth + 1))
          .join('')
          .replace(/\n{2,}/g, '\n')
          .trim();
        const indent = '  '.repeat(listDepth);
        const prefix = tag === 'ol' ? `${idx + 1}. ` : '- ';
        return `${indent}${prefix}${inner}`;
      });
      return `\n\n${lines.join('\n')}\n\n`;
    }

    return childrenText;
  }

  function toAbsoluteUrl(url) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }

  function normalizeMarkdown(md) {
    return md
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function runExtract(options = {}) {
    const opts = {
      includeHeader: options.includeHeader !== false,
      keepLinks: options.keepLinks !== false,
      keepImages: Boolean(options.keepImages)
    };

    const selectionFrag = getSelectionFragment();
    let mode = 'Main Article';
    let rootNode;

    if (selectionFrag) {
      mode = 'Text Selection';
      rootNode = cloneCleanRoot(selectionFrag);
    } else {
      mode = 'Main Article';
      rootNode = cloneCleanRoot(findMainContainer());
    }

    let bodyMd = normalizeMarkdown(nodeToMarkdown(rootNode, opts, 0));

    // Fallback to clean innerText if DOM tree produced almost nothing
    if (bodyMd.length < 30 && !selectionFrag) {
      bodyMd = (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
    }

    const title = (document.title || 'Untitled Page').trim();
    const url = window.location.href;

    const fullMd = opts.includeHeader
      ? `# ${title}\n\nSource: ${url}\n\n---\n\n${bodyMd}`
      : bodyMd;

    const words = fullMd ? fullMd.split(/\s+/).filter(Boolean).length : 0;
    const chars = fullMd.length;
    const estTokens = Math.max(1, Math.ceil(chars / 4));

    return {
      title,
      url,
      mode,
      wordCount: words,
      charCount: chars,
      estTokens,
      markdown: fullMd
    };
  }

  window.__cleanClipExtract = runExtract;
  return runExtract({ includeHeader: true, keepLinks: true, keepImages: false });
})();
