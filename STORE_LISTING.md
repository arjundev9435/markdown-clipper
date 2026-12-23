# CleanClip — Microsoft Edge Add-ons Submission Guide

Your ready-to-upload zip & store images:
- Extension ZIP: `C:\Labs\markdown-clipper\dist\cleanclip-extension-v1.0.0.zip`
- Store Logo (`300x300`): `C:\Labs\markdown-clipper\dist\store-assets\logo-300x300.png`
- Screenshot (`1280x800`): `C:\Labs\markdown-clipper\dist\store-assets\screenshot-1280x800.png`

---

## 1. Properties
- **Category:** `Productivity`
- **Website:** `https://arjundev9435.github.io/markdown-clipper/`
- **Support contact detail:** `arjundev9435@gmail.com`

---

## 2. Privacy
- **Single purpose description:**
  `Extracts the main article or selected text from the user's active tab and converts it locally into clean Markdown or plain text.`
- **`activeTab` justification:**
  `Used only when the user clicks the CleanClip icon to read the currently active tab.`
- **`scripting` justification:**
  `Used to inject the local DOM-to-Markdown extractor (extractor.js) on demand when the user opens the extension popup.`
- **`storage` justification:**
  `Used locally on the user's device to save formatting preferences (header, links, images).`
- **Remote code:** `No, I am not using remote code`
- **Data usage checkboxes:** Leave ALL unchecked.
- **Privacy policy URL:** `https://arjundev9435.github.io/markdown-clipper/privacy.html`

---

## 3. Store Listings (English US)
- **Short Description:**
  `Strip ads, menus, and clutter from any webpage or article and copy clean Markdown for ChatGPT, Claude, Notion, or Obsidian in 1 click.`
- **Description:**
```text
CleanClip turns any webpage, blog post, or documentation page into clean, distraction-free Markdown in 1 click—ready to paste into ChatGPT, Claude, Notion, or Obsidian.

Why waste AI tokens on navigation bars, cookie banners, and sidebar ads? CleanClip automatically strips page clutter locally in your browser and gives you clean Markdown with word and estimated token counts.

FEATURES (100% Free, No Account Required):
• Strips navbars, sidebars, cookie banners, and ads automatically
• Clip the full article or highlight specific text for Selection mode
• Preserves headings, bold/italic text, lists, blockquotes, tables, and fenced code blocks
• Shows live Word Count and ~Token estimate for ChatGPT & Claude
• 1-click Copy Markdown, Download .md file, or Copy Plain Text
• Toggle Title/URL header, links, and images

100% LOCAL & PRIVATE:
All extraction happens locally in your browser with zero external network requests, zero tracking, and zero login required.
```

---

## 4. Submit Screen
- Select: `No, testers can access and test all functionality without any additional info`
- Notes for certification:
  `No login or credentials required. Open https://arjundev9435.github.io/markdown-clipper/ (or any article page), click the CleanClip extension icon, and test Copy Markdown, Download .md, and Copy Plain Text.`
