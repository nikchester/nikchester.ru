import { expect, test } from '@playwright/test';

const publicLinks = [
  'https://t.me/nikchester1',
  'https://github.com/nikchester',
  'https://www.linkedin.com/in/nikita-chaturov-8625a5281/',
  'https://www.fiverr.com/s/DmQQ6gA',
  'https://www.upwork.com/freelancers/~01fcd491cfcecf1f48',
  'https://kwork.ru/user/nikchester',
  'https://unsplash.com/@nikchester',
  'https://www.youtube.com/@Chesterf1eld',
  'https://github.com/nikchester/grafana-prometheus-loki-ansible',
  'https://github.com/nikchester/my-i3-dotfiles',
  'https://github.com/nikchester/nikchester.ru',
  'https://github.com/nikchester/kwork-jobs-parser',
  'https://www.reddit.com/r/RuProgrammers/s/O6DUeSJ1W3',
];

test('renders English portfolio by default and switches to Russian', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Nikita Chaturov' })).toBeVisible();
  await expect(page.getByText('Infrastructure engineer · 3 years’ experience', { exact: true })).toBeVisible();
  await expect(page.locator('#proof strong').filter({ hasText: /^34 minutes$/ })).toBeVisible();
  await expect(page.locator('#proof strong').filter({ hasText: /^170 landing pages$/ })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Cases', exact: true }).locator('.project-card').first()).toBeVisible();
  await expect(page.locator('#work .titlebar')).toHaveCount(0);
  await expect(page.getByText('Bot Protection for a Paid API')).toBeVisible();
  await expect(page.locator('#cv').getByRole('heading', { name: 'CV' })).toBeVisible();
  await expect(page.locator('#freelance .titlebar').getByText('~/contact', { exact: true })).toBeVisible();
  await expect(page.getByText('Linux production infrastructure')).toHaveCount(0);
  await expect(page.getByText('Infrastructure diagnostics')).toHaveCount(0);
  await expect(page.getByText('cat profile.txt')).toHaveCount(0);
  await expect(page.getByText('./healthcheck --contact')).toHaveCount(0);
  await expect(page.getByText(`[${'OK'}]`)).toHaveCount(0);

  await expect(page.getByRole('img', { name: 'Nikita Chaturov', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(page.getByRole('heading', { name: 'Никита Чатуров' })).toBeVisible();
  await expect(page.getByText('Инженер по инфраструктуре · 3 года опыта', { exact: true })).toBeVisible();
  await expect(page.locator('#proof strong').filter({ hasText: /^170\s+лендингов$/ })).toHaveCount(0);
  await expect(page.locator('#freelance .titlebar').getByText('~/contact', { exact: true })).toBeVisible();
  await expect(page.locator('#freelance').getByRole('region', { name: 'Написать' }).getByRole('link', { name: 'Почта' })).toBeVisible();
});

test('has required public links and CV downloads', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Show more cases' }).click();

  for (const href of publicLinks) {
    await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
  }

  for (const href of ['#profile', '#proof', '#work', '#freelance', '#stack', '#personal']) {
    await expect(page.locator(`nav a[href="${href}"]`).first()).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Start' })).toHaveCount(0);

  await expect(page.locator('a[href="/assets/cv/nikita-chaturov-cv.en.pdf"]')).toBeVisible();
  await expect(page.locator('a[href="/assets/cv/nikita-chaturov-cv.ru.pdf"]')).toBeVisible();
  await expect(page.locator('a[href^="mailto:nikchester01@gmail.com"]')).toBeVisible();
  await expect(page.locator('#freelance .freelance-actions a[href="https://t.me/nikchester1"]')).toBeVisible();
  await expect(page.locator('#freelance').getByRole('region', { name: 'Get in touch' }).getByRole('link', { name: 'Email' })).toBeVisible();
  await expect(page.locator('a[href="/en/cases/web-cluster/"]')).toHaveCount(0);
  await expect(page.locator('a[href="https://github.com/nikchester/pi-linux-troubleshooting"]')).toHaveCount(0);
  await expect(page.locator('a[href="/en/cases/bot-protection/"]')).toBeVisible();
});

const marketplaceLinks = [
  'https://www.fiverr.com/s/DmQQ6gA',
  'https://www.upwork.com/freelancers/~01fcd491cfcecf1f48',
  'https://kwork.ru/user/nikchester',
];

for (const lang of ['EN', 'RU']) {
  test(`uses the work Telegram in ${lang}`, async ({ page }) => {
    await page.goto('/');
    if (lang === 'RU') await page.locator('html').getByRole('button', { name: 'Русский' }).click();

    const telegram = 'https://t.me/nikchester1';
    const buttons = page.locator('a.telegram-cta');
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all()) {
      await expect(button).toHaveAttribute('href', telegram);
    }
    const metadata = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
    expect(metadata.sameAs.filter((url: string) => url.startsWith('https://t.me/'))).toEqual([telegram]);
  });

  test(`shows Fiverr, Upwork and Kwork in ${lang}`, async ({ page }) => {
    await page.goto('/');
    if (lang === 'RU') await page.getByRole('button', { name: 'Русский' }).click();

    for (const href of marketplaceLinks) {
      await expect(page.locator(`#freelance a[href="${href}"]`)).toBeVisible();
      await expect(page.locator(`#contact a[href="${href}"]`)).toHaveCount(0);
    }
  });
}

test('does not render duplicated repo field or contact prompt badge', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('.manifest-body dt').filter({ hasText: /^repo:$/ })).toHaveCount(0);
  await expect(page.locator('.manifest-head code').filter({ hasText: /status:/ })).toHaveCount(0);
  await expect(page.getByText('Repository file')).toHaveCount(0);
  await expect(page.locator('#contact .dialog-badge')).toHaveCount(0);
  await expect(page.locator('.project-titlebar .file-icon').first()).toHaveText('>');
});

test('renders personal section and ANSI portrait interaction', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('.personal-photos img')).toHaveCount(7);
  await expect(page.locator('#personal a[href="https://unsplash.com/@nikchester"]')).toBeVisible();
  await expect(page.locator('#personal a[href="https://www.youtube.com/@Chesterf1eld"]')).toBeVisible();
  await expect(page.locator('#personal a[href="https://www.behance.net/chesterfield_art"]')).toBeVisible();
  await expect(page.locator('#contact a[href="https://unsplash.com/@nikchester"]')).toHaveCount(0);
  await expect(page.locator('.photo-ansi')).toHaveAttribute('aria-hidden', 'true');
  const portrait = page.locator('.photo-window');
  await portrait.hover();
  await portrait.focus();
  await expect(page.locator('.photo-ansi')).toHaveCSS('opacity', '0');
  await portrait.click();
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  await portrait.press('Enter');
  await expect(portrait).toHaveAttribute('aria-pressed', 'false');
});

test('toggles ANSI portrait on tap and fits the full art', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  const photoWindow = page.locator('.photo-window');

  await photoWindow.tap();
  await expect(photoWindow).toHaveClass(/show-ansi/);
  await photoWindow.tap();
  await expect(photoWindow).not.toHaveClass(/show-ansi/);
  await expect(page.locator('.photo-ansi')).toHaveCSS('object-fit', 'contain');
  await context.close();
});

test('uses desktop side nav and mobile toggle menu', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await expect(page.locator('.side-nav')).toBeVisible();
  await expect(page.locator('.side-nav-title')).toHaveText('Sections');
  await expect(page.locator('.side-nav a')).toHaveText(['Profile', 'Proof', 'Stack', 'Cases', 'Contact', 'Personal']);
  await expect(page.locator('.hero .menu-bar')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  await expect(page.locator('.side-nav')).toBeHidden();
  const mobileHeader = page.locator('.mobile-nav-header');
  const languageGroup = page.getByRole('group', { name: 'Language' });
  await expect(languageGroup.getByRole('button', { name: 'English' })).toBeVisible();
  await expect(languageGroup.getByRole('button', { name: 'Русский' })).toBeVisible();
  const headerGeometry = await mobileHeader.evaluate((element) => {
    const toggle = element.querySelector('.mobile-nav-toggle')!.getBoundingClientRect();
    const english = element.querySelector('button[lang="en"]')!.getBoundingClientRect();
    const russian = element.querySelector('button[lang="ru"]')!.getBoundingClientRect();
    const header = element.getBoundingClientRect();
    return {
      toggleHeight: toggle.height,
      englishTop: english.top,
      russianTop: russian.top,
      languageHeight: russian.height,
      rightGap: header.right - russian.right,
    };
  });
  expect(headerGeometry.toggleHeight).toBe(44);
  expect(headerGeometry.languageHeight).toBe(44);
  expect(headerGeometry.englishTop).toBe(headerGeometry.russianTop);
  expect(headerGeometry.rightGap).toBeLessThanOrEqual(1);
  const sections = page.getByRole('button', { name: 'Sections' });
  await sections.click();
  const menu = page.locator('.mobile-nav-links');
  await expect(menu).toHaveCSS('border-top-width', '1px');
  await expect(menu).toHaveCSS('border-top-style', 'solid');
  const personal = menu.locator('a[href="#personal"]');
  await expect(personal).toBeVisible();
  await personal.press('Escape');
  await expect(sections).toBeFocused();
  await expect(sections).toHaveAttribute('aria-expanded', 'false');
});

test('moves the hero CTA from top to bottom as the page scrolls on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');

  const cta = page.locator('.hero-terminal .telegram-cta:not(.telegram-cta-ghost)');
  const ghosts = page.locator('.hero-cta-trail .telegram-cta-ghost');
  await expect.poll(() => ghosts.first().evaluate((element) => getComputedStyle(element.parentElement!).opacity)).toBe('0');
  await expect.poll(() => cta.evaluate((element) => element.style.getPropertyValue('--scroll-shift'))).toBe('0px');
  const scrollTo = (y: number) => page.evaluate((target) => new Promise<void>((resolve) => {
    window.addEventListener('scroll', () => resolve(), { once: true });
    window.scrollTo(0, target);
  }), y);
  const trailOpacity = () => ghosts.first().evaluate((element) => element.closest<HTMLElement>('.hero-terminal')?.style.getPropertyValue('--cta-trail-opacity'));

  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await scrollTo(70);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(70);
  await expect.poll(trailOpacity).toBe('1');
  await expect.poll(() => cta.evaluate((element) => Number.parseFloat(element.style.getPropertyValue('--scroll-shift')))).toBeGreaterThan(0);
  await expect(ghosts).toHaveCount(4);
  const ghostStyle = await ghosts.first().evaluate((element) => {
    const ctaBox = element.closest('.hero-terminal')?.querySelector('.telegram-cta:not(.telegram-cta-ghost)')?.getBoundingClientRect();
    const ghostBox = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      fill: style.webkitTextFillColor,
      height: ghostBox.height,
      stroke: style.webkitTextStrokeColor,
      width: ghostBox.width,
      ctaHeight: ctaBox?.height,
      ctaWidth: ctaBox?.width,
    };
  });
  expect(ghostStyle.width).toBe(ghostStyle.ctaWidth);
  expect(ghostStyle.height).toBe(ghostStyle.ctaHeight);
  expect(ghostStyle.background).toBe('rgba(0, 0, 0, 0)');
  expect(ghostStyle.fill).toBe('rgba(0, 0, 0, 0)');
  expect(ghostStyle.stroke).toBe('rgb(148, 227, 176)');

  await scrollTo(140);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(140);
  await expect
    .poll(() => cta.evaluate((element) => Number.parseFloat(element.style.getPropertyValue('--scroll-shift'))))
    .toBeGreaterThan(0);
  const bottomGap = () => cta.evaluate((element) => {
    const terminal = element.parentElement;
    return terminal ? terminal.getBoundingClientRect().bottom - element.getBoundingClientRect().bottom : Infinity;
  });
  await expect.poll(bottomGap).toBeLessThanOrEqual(1);
  await expect.poll(bottomGap).toBeGreaterThanOrEqual(-1);

  await scrollTo(300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(300);
  await expect.poll(bottomGap).toBeLessThanOrEqual(1);
  await expect.poll(bottomGap).toBeGreaterThanOrEqual(-1);
  await expect.poll(() => ghosts.first().evaluate((element) => getComputedStyle(element.parentElement!).opacity)).toBe('0');

  await scrollTo(70);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(70);
  await expect.poll(() => ghosts.first().evaluate((element) => getComputedStyle(element.parentElement!).opacity)).toBe('0');
  await scrollTo(0);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect.poll(() => cta.evaluate((element) => Number.parseFloat(element.style.getPropertyValue('--scroll-shift')))).toBe(0);
  await expect.poll(() => ghosts.first().evaluate((element) => getComputedStyle(element.parentElement!).opacity)).toBe('0');
  await scrollTo(70);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(70);
  await expect.poll(trailOpacity).toBe('1');
  await expect.poll(trailOpacity).toBe('', {
    timeout: 1_000,
  });

  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/');
  const mobileCta = page.locator('.hero-terminal .telegram-cta:not(.telegram-cta-ghost)');
  const mobileMarginTop = await mobileCta.evaluate((element) => getComputedStyle(element).marginTop);
  expect(mobileMarginTop).toBe('20px');
  await expect(mobileCta).not.toHaveAttribute('style', /--scroll-shift/);
});

test('keeps role badge fitted to text', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');

  const badgeWidth = await page.locator('.role').evaluate((element) => element.getBoundingClientRect().width);
  const panelWidth = await page.locator('.hero-terminal').evaluate((element) => element.getBoundingClientRect().width);
  expect(badgeWidth).toBeLessThanOrEqual(panelWidth);
  await expect(page.locator('.role')).toHaveCSS('align-self', 'flex-start');
});

test('uses readable hero heading tracking', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');

  const styles = await page.locator('#hero-title').evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      fontSize: parseFloat(computed.fontSize),
      letterSpacing: parseFloat(computed.letterSpacing),
      lineHeight: parseFloat(computed.lineHeight),
    };
  });

  expect(styles.letterSpacing / styles.fontSize).toBeGreaterThanOrEqual(-0.05);
  expect(styles.lineHeight / styles.fontSize).toBeGreaterThanOrEqual(0.95);
});

test('marks clicked nav item active and makes bottom section active without extra scroll space', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');

  await page.locator('.side-nav a[href="#freelance"]').click();
  await expect(page.locator('.side-nav a[href="#freelance"]')).toHaveClass(/active/);
  await expect(page).toHaveURL(/#freelance$/);

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('.side-nav a[href="#personal"]')).toHaveClass(/active/);
  await expect
    .poll(() => page.evaluate(() => Math.abs(document.documentElement.scrollHeight - (window.scrollY + window.innerHeight))))
    .toBeLessThanOrEqual(2);
});

test('uses directory-style section titlebars and Primary/Secondary tags', async ({ page }) => {
  await page.goto('/');

  for (const title of ['~/proof', '~/stack', '~/personal/photo', '~/personal/music', '~/personal/design']) {
    await expect(page.locator('.titlebar').getByText(title, { exact: true })).toBeVisible();
  }
  await expect(page.locator('#freelance .titlebar')).toHaveCount(1);
  await expect(page.locator('#stack + #cv')).toBeVisible();
  await expect(page.locator('#freelance #contact')).toBeVisible();
  await expect(page.locator('.project-priority').first()).toHaveText('Primary');
  await page.getByRole('button', { name: 'Show more cases' }).click();
  await expect(page.locator('.project-priority').filter({ hasText: 'Supporting' })).toHaveCount(0);
  await expect(page.locator('.project-priority').filter({ hasText: 'Secondary' }).first()).toBeVisible();
});

test('aligns the case priority tag to the right on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const titlebar = page.locator('.project-titlebar').first();
  const priority = titlebar.locator('.project-priority');
  const [barBox, priorityBox] = await Promise.all([titlebar.boundingBox(), priority.boundingBox()]);

  expect(barBox).not.toBeNull();
  expect(priorityBox).not.toBeNull();
  const titlebarRight = barBox!.x + barBox!.width;
  const priorityRight = priorityBox!.x + priorityBox!.width;
  expect(Math.abs(titlebarRight - 12 - priorityRight)).toBeLessThanOrEqual(1);

  const caseGridEdge = await page.locator('.work-grid').evaluate((element) => {
    const edge = getComputedStyle(element, '::after');
    return {
      borderBottom: edge.borderBottomWidth,
      borderRight: edge.borderRightWidth,
      pointerEvents: edge.pointerEvents,
    };
  });
  expect(caseGridEdge).toEqual({ borderBottom: '1px', borderRight: '1px', pointerEvents: 'none' });
});

test('centers framed headings vertically on desktop and mobile', async ({ page }) => {
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    const misaligned = await page.evaluate(() => {
      const bars = document.querySelectorAll('.window > .titlebar, .project-titlebar');
      return Array.from(bars).flatMap((bar) => {
        const parent = bar.getBoundingClientRect();
        const children = Array.from(bar.children);
        const targets = children.length
          ? children
          : [bar];
        return targets.flatMap((target) => {
          const rect = target === bar
            ? (() => {
                const range = document.createRange();
                range.selectNodeContents(target);
                return range.getBoundingClientRect();
              })()
            : target.getBoundingClientRect();
          const delta = Math.abs((parent.top + parent.bottom - rect.top - rect.bottom) / 2);
          return delta > 2 ? [{ text: target.textContent?.trim(), delta }] : [];
        });
      });
    });

    expect(misaligned, `vertical title alignment at ${width}px`).toEqual([]);
  }
});

test('aligns the mobile hero and proof content to one left guide', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 });
  await page.goto('/');

  const offsets = await page.evaluate(() => {
    const guide = document.querySelector('#proof .window-body > h2')?.getBoundingClientRect().left;
    if (guide === undefined) return null;

    const selectors = [
      '.hero-terminal .role',
      '#hero-title',
      '.hero-lead',
      '.hero-visual .photo-window',
      '.hero-status',
      '.hero-details',
      '.hero-terminal > .telegram-cta:not(.telegram-cta-ghost)',
      '#proof .html-block',
    ];

    return Object.fromEntries(
      selectors.map((selector) => {
        const element = document.querySelector(selector);
        return [selector, element ? element.getBoundingClientRect().left - guide : null];
      }),
    );
  });

  expect(offsets).not.toBeNull();
  for (const [selector, offset] of Object.entries(offsets!)) {
    expect(offset, `${selector} left edge`).not.toBeNull();
    expect(Math.abs(offset as number), `${selector} left edge`).toBeLessThanOrEqual(1);
  }
});

for (const viewport of [
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3440, height: 1440 },
]) {
  test(`keeps side nav clear and content centered at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    const nav = page.locator('.side-nav').first();
    const content = page.locator('.desktop-shell').first();
    await expect(nav).toBeVisible();
    await expect(content).toBeVisible();

    const navBox = await nav.boundingBox();
    const contentBox = await content.boundingBox();

    expect(navBox).not.toBeNull();
    expect(contentBox).not.toBeNull();
    const navContentGap = contentBox!.x - (navBox!.x + navBox!.width);
    expect(navContentGap).toBeGreaterThanOrEqual(32);
    expect(navContentGap).toBeLessThanOrEqual(34);

    const contentCenter = contentBox!.x + (contentBox!.width / 2);
    expect(Math.abs(contentCenter - (viewport.width / 2))).toBeLessThanOrEqual(1);
  });
}

test('collapses and expands cases by viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await expect(page.locator('#work .project-card')).toHaveCount(4);
  for (const slug of ['call-reporter', 'sp-week-planner']) {
    await expect(page.locator(`#work a[href="/en/cases/${slug}/"]`)).toBeVisible();
    await expect(page.locator(`#work a[href="https://github.com/nikchester/${slug}"]`)).toBeVisible();
  }
  await page.getByRole('button', { name: 'Show more cases' }).click();
  await expect(page.locator('#work .project-card')).toHaveCount(11);
  await expect(page.locator('#work a[href="/en/cases/hh-applicant-tool-gui/"]')).toBeVisible();
  await expect(page.locator('#work a[href="/en/cases/paperclip-agent-team/"]')).toBeVisible();

  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/');
  await expect(page.locator('#work .project-card')).toHaveCount(2);
});

test('serves static case pages directly', async ({ page }) => {
  await page.goto('/en/cases/web-cluster/');
  await expect(page.getByRole('heading', { name: 'Web Cluster Operations' })).toBeVisible();
  await expect(page.getByText('Archived project:', { exact: false })).toBeVisible();
  await expect(page.getByText('request path')).toBeVisible();
  await expect(page.locator('.stack')).toContainText('Stack:');

  await page.goto('/ru/cases/bot-protection/');
  await expect(page.getByRole('heading', { name: 'Защита сервиса от ботов и ночной сбой хостинга' })).toBeVisible();
  await expect(page.getByText('Ночной сбой 2 ноября 2026')).toBeVisible();
  await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);

  await page.goto('/ru/cases/portal-restore/');
  await expect(page.getByRole('heading', { name: 'Восстановил CRM после кибератаки на Beget' })).toBeVisible();
  await expect(page.locator('.stack')).toContainText('Технологии:');
  await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
  await expect(page.locator('figure img')).toHaveCount(4);
  await expect(page.locator('figure img[src="/assets/cases/img/portal-restore/backups-verify.webp"]')).toBeVisible();
  const back = page.getByRole('link', { name: 'Назад к портфолио' });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const before = await back.boundingBox();
    expect(before).not.toBeNull();
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect(back).toBeInViewport();
    const after = await back.boundingBox();
    expect(after!.x).toBeCloseTo(before!.x, 0);
    expect(after!.y).toBeCloseTo(before!.y, 0);
  }
  await back.click();
  await expect(page).toHaveURL(/\/#work$/);

  for (const lang of ['en', 'ru']) {
    for (const [slug, title] of [['call-reporter', 'Call Reporter'], ['sp-week-planner', 'Week Planner']]) {
      await page.goto(`/${lang}/cases/${slug}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      await expect(page.locator(`a[href="https://github.com/nikchester/${slug}"]`)).toBeVisible();
    }
  }
});

for (const lang of ['en', 'ru']) {
  test(`loads both Week Planner screenshots in ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(`/${lang}/cases/sp-week-planner/`);
    await expect(page.locator('figure img')).toHaveCount(2);
    for (const view of ['week-dark', 'kanban']) {
      const image = page.locator(`figure img[src="/assets/cases/week-planner/${lang}-${view}.webp"]`);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty('naturalWidth', 1400);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test(`loads both Paperclip case diagrams in ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 });
    await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
    await page.goto(`/${lang}/cases/paperclip-agent-team/`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('figure img')).toHaveCount(2);

    for (const diagram of ['architecture', 'pipeline']) {
      const path = `/assets/cases/img/paperclip-agent-team/${diagram}-${lang}.webp`;
      const link = page.locator(`figure a[href="${path}"]`);
      const image = link.locator('img');
      await expect(image).toHaveAttribute('src', path);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty('naturalWidth', 2320);
    }
  });
}

test('applies Russian typography transform without breaking links', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Русский' }).click();

  const heroHtml = await page.locator('#profile .hero-lead .html-block').innerHTML();
  expect(heroHtml).toContain('и&nbsp;');
  await expect(page.locator('a[href="https://www.youtube.com/@Chesterf1eld"]')).toBeVisible();
});

for (const width of [360, 768, 1366, 1920]) {
  test(`does not overflow horizontally at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasOverflow).toBe(false);
  });
}
