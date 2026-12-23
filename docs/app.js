(() => {
  const presets = {
    blog: {
      title: 'How to Speed Up Web Apps in 2026',
      url: 'https://example.com/blog/fast-web-apps',
      nav: 'NAV: Home | Pricing | Login | Sign Up Free',
      ad: 'SPONSORED AD: Buy Cloud Widget X for 50% Off!',
      cookie: 'Cookie Notice: We use 42 tracking cookies. [Accept All]',
      html: `
        <h3>How to Speed Up Web Apps in 2026</h3>
        <p>Modern web apps feel instant when you ship <strong>minimal JavaScript</strong> and read <a href="https://web.dev">Web Vitals guides</a>.</p>
        <ul>
          <li>Compress images and inline critical styles</li>
          <li>Cache static pages on a global CDN</li>
        </ul>
        <pre><code class="language-js">console.log("Clean Markdown preserves code blocks!");</code></pre>
      `,
      markdown: (opts) => {
        const link = opts.keepLinks ? '[Web Vitals guides](https://web.dev)' : 'Web Vitals guides';
        const body = [
          '### How to Speed Up Web Apps in 2026',
          '',
          `Modern web apps feel instant when you ship **minimal JavaScript** and read ${link}.`,
          '',
          '- Compress images and inline critical styles',
          '- Cache static pages on a global CDN',
          '',
          '```js',
          'console.log("Clean Markdown preserves code blocks!");',
          '```'
        ].join('\n');
        return opts.includeHeader
          ? `# How to Speed Up Web Apps in 2026\n\nSource: https://example.com/blog/fast-web-apps\n\n---\n\n${body}`
          : body;
      }
    },
    docs: {
      title: 'REST API Rate Limits Reference',
      url: 'https://docs.example.com/rate-limits',
      nav: 'DOCS MENU: Overview | SDKs | Changelog | Support',
      ad: 'BANNER: Join our webinar next Tuesday!',
      cookie: 'Your privacy choices [Manage Cookies]',
      html: `
        <h3>REST API Rate Limits Reference</h3>
        <p>All API endpoints return standard rate limit headers using <a href="https://docs.example.com/auth">Bearer Auth</a>.</p>
        <table>
          <thead><tr><th>Plan</th><th>Requests/min</th><th>Burst</th></tr></thead>
          <tbody>
            <tr><td>Free</td><td>60</td><td>10</td></tr>
            <tr><td>Pro</td><td>600</td><td>100</td></tr>
          </tbody>
        </table>
      `,
      markdown: (opts) => {
        const link = opts.keepLinks ? '[Bearer Auth](https://docs.example.com/auth)' : 'Bearer Auth';
        const body = [
          '### REST API Rate Limits Reference',
          '',
          `All API endpoints return standard rate limit headers using ${link}.`,
          '',
          '| Plan | Requests/min | Burst |',
          '| --- | --- | --- |',
          '| Free | 60 | 10 |',
          '| Pro | 600 | 100 |'
        ].join('\n');
        return opts.includeHeader
          ? `# REST API Rate Limits Reference\n\nSource: https://docs.example.com/rate-limits\n\n---\n\n${body}`
          : body;
      }
    },
    research: {
      title: 'Local-First Software Principles',
      url: 'https://research.example.com/local-first',
      nav: 'JOURNAL: Archive | Authors | Subscribe',
      ad: 'PROMO: Upgrade to Premium Reader Today',
      cookie: 'Accept essential & marketing cookies',
      html: `
        <h3>Local-First Software Principles</h3>
        <blockquote>Software works faster and lasts longer when user data stays on the local device first.</blockquote>
        <p>Explore the full <a href="https://research.example.com/paper">benchmark study</a>:</p>
        <ul>
          <li>Zero server latency for core actions</li>
          <li>Complete user ownership of exported files</li>
        </ul>
      `,
      markdown: (opts) => {
        const link = opts.keepLinks ? '[benchmark study](https://research.example.com/paper)' : 'benchmark study';
        const body = [
          '### Local-First Software Principles',
          '',
          '> Software works faster and lasts longer when user data stays on the local device first.',
          '',
          `Explore the full ${link}:`,
          '',
          '- Zero server latency for core actions',
          '- Complete user ownership of exported files'
        ].join('\n');
        return opts.includeHeader
          ? `# Local-First Software Principles\n\nSource: https://research.example.com/local-first\n\n---\n\n${body}`
          : body;
      }
    }
  };

  const mockWebpage = document.getElementById('mockWebpage');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const demoHeaderToggle = document.getElementById('demoHeaderToggle');
  const demoLinksToggle = document.getElementById('demoLinksToggle');
  const runDemoBtn = document.getElementById('runDemoBtn');
  const demoOutputMeta = document.getElementById('demoOutputMeta');
  const demoPreviewCode = document.getElementById('demoPreviewCode');
  const demoCopyMd = document.getElementById('demoCopyMd');
  const demoDownloadMd = document.getElementById('demoDownloadMd');
  const demoToast = document.getElementById('demoToast');

  let activeKey = 'blog';
  let lastMarkdown = '';

  function renderMockPage() {
    const p = presets[activeKey];
    mockWebpage.innerHTML = `
      <div class="mock-nav">${p.nav}</div>
      <div class="mock-article">${p.html}</div>
      <div class="mock-ad">${p.ad}</div>
      <div class="mock-cookie">${p.cookie}</div>
    `;
  }

  function extractDemo() {
    const p = presets[activeKey];
    lastMarkdown = p.markdown({
      includeHeader: demoHeaderToggle.checked,
      keepLinks: demoLinksToggle.checked
    });
    const words = lastMarkdown.split(/\s+/).filter(Boolean).length;
    const estTokens = Math.max(1, Math.ceil(lastMarkdown.length / 4));
    demoOutputMeta.textContent = `Clutter removed • ${words} words • ~${estTokens} tokens`;
    demoPreviewCode.textContent = lastMarkdown;
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeKey = btn.dataset.preset;
      renderMockPage();
      extractDemo();
    });
  });

  demoHeaderToggle.addEventListener('change', extractDemo);
  demoLinksToggle.addEventListener('change', extractDemo);
  runDemoBtn.addEventListener('click', extractDemo);

  function notify(msg) {
    demoToast.textContent = msg;
    demoToast.classList.remove('hidden');
    clearTimeout(notify._t);
    notify._t = setTimeout(() => demoToast.classList.add('hidden'), 2200);
  }

  demoCopyMd.addEventListener('click', async () => {
    await navigator.clipboard.writeText(lastMarkdown);
    notify('Clean Markdown copied!');
  });

  demoDownloadMd.addEventListener('click', () => {
    const blob = new Blob([lastMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleanclip-${activeKey}.md`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded cleanclip-${activeKey}.md!`);
  });

  renderMockPage();
  extractDemo();
})();
