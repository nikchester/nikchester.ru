import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const root = process.cwd();
const langs = ['en', 'ru'];
const outDir = path.join(root, 'src', 'generated');
const publicDir = path.join(root, 'public');

marked.setOptions({ gfm: true, breaks: false });
marked.use({
  renderer: {
    code(token) {
      if (token.lang === 'mermaid') return `<pre class="mermaid">${token.text}</pre>`;
      return false;
    },
  },
});

const ruShortWords = ['в', 'и', 'с', 'к', 'у', 'о', 'а', 'но', 'на', 'по', 'за', 'из', 'от', 'до', 'для'];
const ruShortWordPattern = new RegExp(`(^|[\\s(])(${ruShortWords.join('|')})\\s+`, 'giu');
const safetyForbiddenTerms = [
  'iptables -A',
  'nft add rule',
  'chain input',
  'fail2ban jail',
  'hostile subnet',
  'private key',
  'password',
  'token=',
];
const allowedCaseUrls = new Set([
  'https://github.com/nikchester/HestiaCP_scripts',
  'https://github.com/nikchester/call-reporter',
  'https://github.com/nikchester/hh-applicant-tool-gui',
  'https://github.com/nikchester/hh-applicant-tool-gui/releases/latest',
  'https://github.com/nikchester/minecraft-server',
  'https://github.com/nikchester/sp-week-planner',
  'https://github.com/s3rgeym/hh-applicant-tool',
  'https://nikchester.ru',
]);

function applyRussianTypography(html) {
  const parts = html.split(/(<[^>]+>)/g);
  const stack = [];

  return parts.map((part) => {
    if (!part) return part;
    if (part.startsWith('<')) {
      const close = part.match(/^<\/(pre|code|a)>/i);
      const open = part.match(/^<(pre|code|a)(\s|>)/i);
      if (close) stack.pop();
      else if (open) stack.push(open[1].toLowerCase());
      return part;
    }
    if (stack.length > 0) return part;
    return part.replace(ruShortWordPattern, (_match, prefix, word) => `${prefix}${word}\u00a0`);
  }).join('');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function validateCaseSafety(slug, raw) {
  const failures = [];
  const ipPattern = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\/\d{1,2})?\b/g;
  const privateHostnamePattern = /\b(?:[a-z0-9-]+\.)+(?:local|internal|lan|corp|home|private)\b/gi;
  const secretPattern = /\b(?:AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]+)\b/g;
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  const urlPattern = /https?:\/\/[^\s)"'<>]+/g;

  for (const match of raw.matchAll(ipPattern)) failures.push(`IP/CIDR-like value: ${match[0]}`);
  for (const match of raw.matchAll(privateHostnamePattern)) failures.push(`private hostname: ${match[0]}`);
  for (const match of raw.matchAll(secretPattern)) failures.push(`secret-like value: ${match[0]}`);
  for (const match of raw.matchAll(emailPattern)) {
    if (match[0].toLowerCase() !== 'nikchester01@gmail.com') failures.push(`non-allowlisted email: ${match[0]}`);
  }
  for (const term of safetyForbiddenTerms) {
    if (raw.toLowerCase().includes(term.toLowerCase())) failures.push(`forbidden term: ${term}`);
  }
  for (const match of raw.matchAll(urlPattern)) {
    const url = match[0].replace(/[),.]+$/, '');
    if (!allowedCaseUrls.has(url)) failures.push(`non-allowlisted case URL: ${url}`);
  }

  if (failures.length > 0) {
    throw new Error(`Unsafe case content in ${slug}:\n${failures.join('\n')}`);
  }
}

async function readMarkdown(filePath) {
  const raw = await readFile(filePath, 'utf8');
  const parsed = matter(raw);
  const lang = filePath.includes(`${path.sep}ru${path.sep}`) ? 'ru' : 'en';
  const html = marked.parse(parsed.content).trim();
  return {
    meta: parsed.data,
    html: lang === 'ru' ? applyRussianTypography(html) : html,
    text: parsed.content.trim(),
    raw,
  };
}

async function readWork(lang) {
  const workDir = path.join(root, 'content', lang, 'work');
  const files = (await readdir(workDir)).filter((file) => file.endsWith('.md')).sort();
  const priority = { primary: 0, supporting: 1 };
  const items = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, '');
      const item = await readMarkdown(path.join(workDir, file));
      return {
        slug,
        title: String(item.meta.title ?? slug),
        priority: String(item.meta.priority ?? 'supporting'),
        order: Number(item.meta.order ?? 50),
        url: String(item.meta.url ?? ''),
        caseUrl: item.meta.caseUrl ? String(item.meta.caseUrl) : '',
        redditUrl: item.meta.redditUrl ? String(item.meta.redditUrl) : '',
        stack: String(item.meta.stack ?? ''),
        html: item.html,
      };
    }),
  );

  return items.sort((a, b) => {
    const priorityDelta = (priority[a.priority] ?? 9) - (priority[b.priority] ?? 9);
    return priorityDelta || a.order - b.order || a.title.localeCompare(b.title);
  });
}

async function readCases(lang) {
  const casesDir = path.join(root, 'content', lang, 'cases');
  const files = (await readdir(casesDir)).filter((file) => file.endsWith('.md')).sort();
  const cases = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, '');
      const filePath = path.join(casesDir, file);
      const item = await readMarkdown(filePath);
      validateCaseSafety(`${lang}/${slug}`, item.raw);
      return {
        slug,
        title: String(item.meta.title ?? slug),
        summary: String(item.meta.summary ?? ''),
        relatedWorkSlug: String(item.meta.relatedWorkSlug ?? ''),
        stack: String(item.meta.stack ?? ''),
        html: item.html,
      };
    }),
  );

  return cases;
}

function renderCasePage(lang, caseItem) {
  const backLabel = lang === 'ru' ? 'Назад к портфолио' : 'Back to portfolio';
  const stackLabel = lang === 'ru' ? 'Технологии' : 'Stack';
  const diagramLabels = lang === 'ru'
    ? { diagram: 'Схема', expand: 'На весь экран', close: 'Закрыть' }
    : { diagram: 'Diagram', expand: 'Fullscreen', close: 'Close' };
  const title = escapeHtml(caseItem.title);
  const summary = escapeHtml(caseItem.summary);
  const stack = escapeHtml(caseItem.stack);
  // Static toolbar keeps its space from the first paint (no layout shift); the script reveals the button.
  const diagramTools = `<div class="titlebar mermaid-tools"><span>${escapeHtml(diagramLabels.diagram)}</span>`
    + `<button type="button" class="text-action mermaid-expand" aria-haspopup="dialog" hidden>${escapeHtml(diagramLabels.expand)}</button></div>`;
  const bodyHtml = caseItem.html.replaceAll('<pre class="mermaid">', () => `${diagramTools}<pre class="mermaid">`);
  // Keep figures that occur within the narrative in their original reading order.
  const trailingFigures = bodyHtml.match(/(?:<figure\b[^>]*>(?:(?!<\/figure>)[\s\S])*<\/figure>\s*)+$/u);
  const caseContent = trailingFigures
    ? `<div class="case-narrative">${bodyHtml.slice(0, trailingFigures.index)}</div>\n`
      + `<div class="case-evidence">${trailingFigures[0]}</div>`
    : bodyHtml;

  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${summary}" />
    <meta name="theme-color" content="#050807" />
    <link rel="canonical" href="https://nikchester.ru/${lang}/cases/${caseItem.slug}/" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/assets/site-theme.css" />
    <link rel="stylesheet" href="/assets/case-fonts/fonts.css" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${summary}" />
    <meta property="og:url" content="https://nikchester.ru/${lang}/cases/${caseItem.slug}/" />
    <meta property="og:image" content="https://nikchester.ru/og-image.svg" />
    <title>${title} - Nikita Chaturov</title>
    <style>
      main { --case-width: 760px; --case-top: 28px; width: min(var(--case-width), calc(100% - 28px)); margin: 0 auto; padding: var(--case-top) 0 14px; }
      article > .titlebar { background: var(--active-chrome); overflow-wrap: anywhere; }
      .case-intro { background: var(--bg); border-bottom: 1px solid var(--line); }
      h1 { font-size: clamp(1.85rem, 4.2vw, 3rem); line-height: 1.1; letter-spacing: -.035em; margin: 0 0 12px; overflow-wrap: anywhere; text-wrap: balance; }
      .summary { color: var(--muted); font-size: 1.05rem; max-width: 68ch; margin: 0; }
      .stack { color: var(--amber); font-family: var(--mono); font-size: .82rem; margin: 14px 0 0; overflow-wrap: anywhere; }
      .case-body { overflow-wrap: anywhere; }
      :is(.case-body, .case-narrative) > :first-child { margin-top: 0; }
      :is(.case-body, .case-evidence) > :last-child { margin-bottom: 0; }
      h2 { font-size: clamp(1.18rem, 2vw, 1.45rem); line-height: 1.2; margin: 26px 0 10px; }
      pre, code { font-family: var(--mono); }
      pre:not(.mermaid) { background: var(--bg); border: 1px solid var(--line); color: var(--text); overflow-x: auto; padding: 16px; }
      pre.mermaid { background: var(--bg); border: 1px solid var(--line); overflow-x: auto; padding: 16px; }
      pre.mermaid svg, .mermaid-dialog-body svg { display: block; margin: 0 auto; max-width: none; height: auto; }
      pre.mermaid:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }
      .mermaid-tools, .mermaid-dialog-bar { gap: 8px; }
      .mermaid-tools { border: 1px solid var(--line); min-height: 50px; }
      .mermaid-tools { margin-top: 18px; }
      .mermaid-tools + pre.mermaid { border-top: 0; margin-top: 0; }
      .mermaid-dialog { background: var(--panel); border: 1px solid var(--line); color: var(--text); height: calc(100vh - 24px); height: calc(100dvh - 24px); max-height: none; max-width: none; padding: 0; width: calc(100vw - 24px); }
      .mermaid-dialog[open] { display: flex; flex-direction: column; }
      .mermaid-dialog::backdrop { background: rgba(0,0,0,.75); }
      .mermaid-dialog-bar { border-width: 0 0 1px; }
      .mermaid-dialog-body { background: var(--bg); flex: 1; overflow: auto; padding: 16px; }
      html:has(.mermaid-dialog[open]) { overflow: hidden; }
      .case-nav { position: sticky; top: calc(var(--case-top) - 8px); z-index: 10; background: var(--bg); padding: 8px 0; margin: -8px 0 4px; box-shadow: 0 -20px var(--bg); }
      .badge { color: var(--amber); font-family: var(--mono); font-size: .78rem; }
      figure { margin: 18px 0 22px; }
      figure img { display: block; max-width: 100%; height: auto; border: 1px solid var(--line); background: var(--bg); }
      figcaption { color: var(--muted); font-size: .88rem; line-height: 1.45; margin-top: 8px; }
      @media (max-width: 600px) {
        main { --case-top: 14px; }
      }
      @media (min-width: 1400px) {
        .case-nav { position: fixed; top: var(--case-top); right: calc(50% + var(--case-width) / 2 + 24px); background: transparent; padding: 0; margin: 0; box-shadow: none; }
      }
      @media (min-width: 1600px) {
        main:has(.case-evidence) { --case-width: 1200px; }
        .case-body:has(> .case-evidence) { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 36px; align-items: start; }
        .case-evidence > :first-child { margin-top: 0; }
      }
    </style>
  </head>
  <body>
    <main>
      <nav class="case-nav">
        <a class="text-action back" href="/#work">${escapeHtml(backLabel)}</a>
      </nav>
      <article class="window">
        <div class="titlebar"><span>~/cases/${escapeHtml(caseItem.slug)}</span></div>
        <header class="window-body case-intro">
          <h1>${title}</h1>
          <p class="summary">${summary}</p>
          <div class="stack">${stackLabel}: ${stack}</div>
        </header>
        <div class="window-body case-body">${caseContent}</div>
      </article>
      <script type="module">
        import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
        const labels = ${JSON.stringify({ diagram: diagramLabels.diagram, close: diagramLabels.close })};
        const diagrams = [...document.querySelectorAll('pre.mermaid')];
        // Natural size (14px text) instead of shrinking to the column; compact spacing keeps the width down.
        mermaid.initialize({
          startOnLoad: false,
          flowchart: { useMaxWidth: false, htmlLabels: true, nodeSpacing: 15, rankSpacing: 25, wrappingWidth: 120, padding: 8 },
          theme: 'base',
          themeVariables: {
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            fontSize: '14px',
            background: '#05070b',
            primaryColor: '#131720',
            primaryTextColor: '#e6edf3',
            primaryBorderColor: '#2a3342',
            lineColor: '#4ade80',
            secondaryColor: '#131720',
            tertiaryColor: '#131720',
            clusterBkg: '#0b0e13',
            clusterBorder: '#2a3342',
            edgeLabelBackground: '#05070b',
          },
        });
        if (diagrams.length > 0) {
          await mermaid.run({ nodes: diagrams });

          // Fullscreen view: the rendered svg moves into a modal dialog and back on close.
          const dialog = document.createElement('dialog');
          const bar = document.createElement('div');
          const title = document.createElement('span');
          const closeButton = document.createElement('button');
          const body = document.createElement('div');
          dialog.className = 'mermaid-dialog';
          dialog.setAttribute('aria-label', labels.diagram);
          bar.className = 'titlebar mermaid-dialog-bar';
          title.textContent = labels.diagram;
          closeButton.type = 'button';
          closeButton.className = 'text-action mermaid-close';
          closeButton.textContent = labels.close;
          body.className = 'mermaid-dialog-body';
          body.tabIndex = 0;
          bar.append(title, closeButton);
          dialog.append(bar, body);
          document.body.append(dialog);

          let active = null;
          closeButton.addEventListener('click', () => dialog.close());
          dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
          dialog.addEventListener('close', () => {
            if (!active) return;
            active.pre.append(active.svg);
            active.pre.style.minHeight = '';
            active.button.focus();
            active = null;
          });

          for (const pre of diagrams) {
            const svg = pre.querySelector('svg');
            const tools = pre.previousElementSibling;
            const button = tools && tools.classList.contains('mermaid-tools') ? tools.querySelector('.mermaid-expand') : null;
            if (!svg || !button) continue;
            pre.tabIndex = 0;
            pre.setAttribute('role', 'region');
            pre.setAttribute('aria-label', labels.diagram);
            button.addEventListener('click', () => {
              pre.style.minHeight = pre.offsetHeight + 'px';
              body.append(svg);
              active = { pre, svg, button };
              dialog.showModal();
            });
            button.hidden = false;
          }
        }
      </script>
    </main>
  </body>
</html>`;
}

async function writeCasePages(lang, cases) {
  await Promise.all(cases.map(async (caseItem) => {
    const caseDir = path.join(publicDir, lang, 'cases', caseItem.slug);
    await mkdir(caseDir, { recursive: true });
    await writeFile(path.join(caseDir, 'index.html'), renderCasePage(lang, caseItem), 'utf8');
  }));
}

async function writeCaseFonts() {
  const fontDir = path.join(publicDir, 'assets', 'case-fonts');
  await mkdir(fontDir, { recursive: true });
  const styles = [];
  for (const family of ['inter', 'jetbrains-mono']) {
    for (const subset of ['latin', 'cyrillic']) {
      for (const weight of [400, 700]) {
        const source = path.join(root, 'node_modules', '@fontsource', family);
        const sheet = await readFile(path.join(source, `${subset}-${weight}.css`), 'utf8');
        const files = [...sheet.matchAll(/url\(\.\/files\/([\w.-]+)\)/g)];
        await Promise.all(files.map(([, file]) => copyFile(path.join(source, 'files', file), path.join(fontDir, file))));
        styles.push(sheet.replaceAll('./files/', './'));
      }
    }
  }
  await writeFile(path.join(fontDir, 'fonts.css'), styles.join('\n'), 'utf8');
}

await writeCaseFonts();
const content = {};

for (const lang of langs) {
  const hero = await readMarkdown(path.join(root, 'content', lang, 'hero.md'));
  const proof = await readMarkdown(path.join(root, 'content', lang, 'proof.md'));
  const freelance = await readMarkdown(path.join(root, 'content', lang, 'freelance.md'));
  const approach = await readMarkdown(path.join(root, 'content', lang, 'approach.md'));
  const stack = await readMarkdown(path.join(root, 'content', lang, 'stack.md'));
  const contact = await readMarkdown(path.join(root, 'content', lang, 'contact.md'));
  const work = await readWork(lang);
  const cases = await readCases(lang);
  await writeCasePages(lang, cases);

  content[lang] = {
    hero: { ...hero.meta, html: hero.html },
    proof: { ...proof.meta, html: proof.html },
    freelance: { ...freelance.meta, html: freelance.html },
    approach: { ...approach.meta, html: approach.html },
    stack: { ...stack.meta, html: stack.html },
    contact: { ...contact.meta, html: contact.html },
    work,
    cases,
  };
}

const moduleText = `// Generated by scripts/build-content.mjs. Do not edit manually.\n\nexport const siteContent = ${JSON.stringify(content, null, 2)} as const;\n`;

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, 'content.ts'), moduleText, 'utf8');
