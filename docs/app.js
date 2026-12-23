(() => {
  const runDemoBtn = document.getElementById('runDemoBtn');
  const demoOutputBox = document.getElementById('demoOutputBox');
  const demoOutputMeta = document.getElementById('demoOutputMeta');
  const demoPreviewCode = document.getElementById('demoPreviewCode');
  const demoCopyMd = document.getElementById('demoCopyMd');
  const demoDownloadMd = document.getElementById('demoDownloadMd');
  const demoToast = document.getElementById('demoToast');

  let lastMarkdown = '';

  runDemoBtn.addEventListener('click', () => {
    const article = document.querySelector('#mockWebpage .mock-article');
    const title = article.querySelector('h3')?.innerText.trim() || 'Article';
    const intro = article.querySelector('p')?.innerText.trim() || '';
    const listItems = Array.from(article.querySelectorAll('li')).map((li) => `- ${li.innerText.trim()}`);
    const code = article.querySelector('pre code')?.innerText.trim() || '';

    lastMarkdown = [
      `# ${title}`,
      '',
      intro,
      '',
      ...listItems,
      '',
      '```js',
      code,
      '```'
    ].join('\n');

    const words = lastMarkdown.split(/\s+/).filter(Boolean).length;
    const estTokens = Math.ceil(lastMarkdown.length / 4);
    demoOutputMeta.textContent = `Clutter stripped • ${words} words • ~${estTokens} tokens`;
    demoPreviewCode.textContent = lastMarkdown;
    demoOutputBox.classList.remove('hidden');
  });

  function notify(msg) {
    demoToast.textContent = msg;
    demoToast.classList.remove('hidden');
    clearTimeout(notify._t);
    notify._t = setTimeout(() => demoToast.classList.add('hidden'), 2200);
  }

  demoCopyMd.addEventListener('click', async () => {
    if (!lastMarkdown) return;
    await navigator.clipboard.writeText(lastMarkdown);
    notify('Clean Markdown copied!');
  });

  demoDownloadMd.addEventListener('click', () => {
    if (!lastMarkdown) return;
    const blob = new Blob([lastMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleanclip-demo.md';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded cleanclip-demo.md!');
  });
})();
