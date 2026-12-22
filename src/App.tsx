import { useEffect, useRef, useState } from 'react';
import { detectLanguage, storeLanguage } from './detectLanguage';
import { siteContent } from './generated/content';
import { siteConfig } from './siteConfig';
import type { Language, PageContent } from './types';

const labels = {
  en: {
    work: 'Cases',
    profile: 'Profile',
    proof: 'Proof',
    sections: 'Sections',
    language: 'Language',
    menu: 'Menu',
    showMoreCases: 'Show more cases',
    stack: 'Stack',
    cv: 'CV',
    downloadEn: 'Download EN CV',
    downloadRu: 'Download RU CV',
    email: 'Email',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    freelance: 'Contact',
    contactVia: 'Contact via',
    contactViaTelegram: 'Contact via Telegram',
    caseDetails: 'Case details',
    personal: 'Personal',
    playCover: 'Play cover',
    openProject: 'GitHub',
    openRedditPost: 'Reddit post',
    photoAlt: 'Nikita Chaturov',
    terminalReady: 'diagnostics complete / ready for contact',
    commandProfile: './whoami',
    commandProof: './healthcheck --summary',
    commandStack: 'Stack',
    yamlProblem: 'problem',
    yamlAction: 'action',
    yamlResult: 'result',
    yamlStack: 'stack',
    internalCase: 'Internal case',
    priorityPrimary: 'Primary',
    prioritySecondary: 'Secondary',
    langAuto: 'Language chosen automatically',
  },
  ru: {
    work: 'Кейсы',
    profile: 'Профиль',
    proof: 'Факты',
    sections: 'Разделы',
    language: 'Язык',
    menu: 'Меню',
    showMoreCases: 'Показать ещё кейсы',
    stack: 'Стек',
    cv: 'Резюме',
    downloadEn: 'Скачать резюме на английском',
    downloadRu: 'Скачать резюме на русском',
    email: 'Почта',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    freelance: 'Связаться',
    contactVia: 'Написать через',
    contactViaTelegram: 'Написать в Telegram',
    caseDetails: 'Подробнее',
    personal: 'Личное',
    playCover: 'Воспроизвести кавер',
    openProject: 'GitHub',
    openRedditPost: 'Пост на Reddit',
    photoAlt: 'Никита Чатуров',
    terminalReady: 'Готов к работе',
    commandProfile: './whoami',
    commandProof: './healthcheck --summary',
    commandStack: 'Стек',
    yamlProblem: 'problem',
    yamlAction: 'action',
    yamlResult: 'result',
    yamlStack: 'технологии',
    internalCase: 'Внутренний кейс',
    priorityPrimary: 'Основной',
    prioritySecondary: 'Вторичный',
    langAuto: 'Язык выбран автоматически',
  },
} as const;

function HtmlBlock({ html }: { html: string }) {
  return <div className="html-block" dangerouslySetInnerHTML={{ __html: html }} />;
}

function readCaseParagraphs(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;

  return Array.from(template.content.querySelectorAll('p'), (paragraph) => {
    const leadingText = paragraph.firstChild;
    if (leadingText instanceof HTMLElement && leadingText.tagName === 'STRONG') {
      const label = leadingText.textContent.trim();
      if (label.endsWith(':')) {
        leadingText.remove();
        return { label: label.toLowerCase(), text: paragraph.textContent.trim() };
      }
    }
    return { label: null, text: paragraph.textContent.trim() };
  });
}

function protectEnglishHeading(value: string, lang: Language) {
  if (lang !== 'en') return value;
  return value.replace(/\b(a|an|and|as|at|for|from|in|of|on|or|the|to|with)\s+/gi, '$1\u00a0');
}

function sectionPath(id?: string) {
  if (!id) return '';
  return `~/${id}`;
}

function TitleBar({
  title,
  lang,
  titleId,
  children,
}: {
  title: string;
  lang: Language;
  titleId?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="titlebar">
      <span id={titleId}>{protectEnglishHeading(title, lang)}</span>
      {children}
    </div>
  );
}

function Window({
  title,
  children,
  className = '',
  id,
  status,
  lang,
  pathName = id,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
  status?: string;
  lang: Language;
  pathName?: string;
}) {
  const headingId = `${id ?? title.replace(/\W+/g, '-').toLowerCase()}-title`;
  const path = sectionPath(pathName);

  return (
    <section id={id} className={`window ${className}`} aria-labelledby={headingId}>
      <TitleBar title={path || title} lang={lang} titleId={headingId} />
      <div className="window-body">{children}</div>
      {status ? <div className="statusbar">{status}</div> : null}
    </section>
  );
}

const armeniaTimeOptions = {
  timeZone: 'Asia/Yerevan',
  minute: '2-digit',
} as const;

const armeniaTime = {
  en: new Intl.DateTimeFormat('en-US', { ...armeniaTimeOptions, hour: 'numeric', hourCycle: 'h12' }),
  ru: new Intl.DateTimeFormat('ru-RU', { ...armeniaTimeOptions, hour: '2-digit', hourCycle: 'h23' }),
};

function HeroStatus({ lang }: { lang: Language }) {
  const [time, setTime] = useState(() => Date.now());

  useEffect(() => {
    let timer: number;
    function updateTime() {
      const now = Date.now();
      setTime(now);
      timer = window.setTimeout(updateTime, 60_000 - now % 60_000);
    }
    updateTime();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="hero-status">
      <span className="hero-status-line">
        <span>{lang === 'ru' ? 'Живу в Армении' : 'I live in Armenia'}</span>
        <span aria-hidden="true">·</span>
        <span className="hero-local-time">
          {lang === 'ru' ? 'У меня сейчас' : 'My local time:'}{' '}
          <time dateTime={new Date(time).toISOString()}>{armeniaTime[lang].format(time)}</time>
        </span>
      </span>
      <span className="hero-status-line">{lang === 'ru' ? 'Отвечаю в течение суток' : 'I reply within 24 hours'}</span>
    </div>
  );
}

function TelegramCta({ lang, label, descriptionId }: { lang: Language; label: string; descriptionId?: string }) {
  return (
    <a className="telegram-cta" href={siteConfig.telegramUrl} aria-label={label} aria-describedby={descriptionId}>
      <TelegramCtaContent lang={lang} />
    </a>
  );
}

function TelegramCtaContent({ lang }: { lang: Language }) {
  return (
    <>
      {lang === 'ru' ? 'Написать' : 'Message me'}
      <svg viewBox="0 0 48 24" fill="none" aria-hidden="true">
        <path d="M2 12h42m-10-9 10 9-10 9" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    </>
  );
}

function Hero({
  content,
  lang,
}: {
  content: PageContent;
  lang: Language;
}) {
  const text = labels[lang];
  const [showAnsi, setShowAnsi] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroTemplate = document.createElement('template');
  heroTemplate.innerHTML = content.hero.html;
  const paragraphs = Array.from(heroTemplate.content.children);
  const leadHtml = paragraphs[0]?.outerHTML ?? '';
  const detailsHtml = paragraphs.slice(1).map((paragraph) => paragraph.outerHTML).join('');

  useEffect(() => {
    const hero = heroRef.current;
    const terminal = hero?.querySelector<HTMLElement>('.hero-terminal');
    const cta = terminal?.querySelector<HTMLElement>('.telegram-cta:not(.telegram-cta-ghost)');
    if (!hero || !terminal || !cta) return;

    const desktop = window.matchMedia('(min-width: 781px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const trailProperties = ['--cta-trail-1', '--cta-trail-2', '--cta-trail-3', '--cta-trail-4'];
    let frame = 0;
    let trailHideTimer = 0;

    const hideTrail = () => {
      window.clearTimeout(trailHideTimer);
      trailHideTimer = 0;
      terminal.style.removeProperty('--cta-trail-opacity');
    };

    const updatePosition = () => {
      frame = 0;
      if (!desktop.matches || reducedMotion.matches) {
        cta.style.removeProperty('--scroll-shift');
        trailProperties.forEach((property) => terminal.style.removeProperty(property));
        hideTrail();
        return;
      }

      const scrollY = window.scrollY;
      const currentShift = Number.parseFloat(cta.style.getPropertyValue('--scroll-shift')) || 0;
      const availableTravel = Math.max(
        0,
        terminal.getBoundingClientRect().bottom - cta.getBoundingClientRect().bottom + currentShift,
      );
      const scrollRange = 140;
      const progress = Math.min(1, Math.max(0, scrollY / scrollRange));
      const origin = cta.offsetTop;
      trailProperties.forEach((property, index) => {
        const step = (index + 1) / (trailProperties.length + 1);
        terminal.style.setProperty(property, `${origin + availableTravel * step}px`);
      });
      cta.style.setProperty('--scroll-shift', `${availableTravel * progress}px`);
    };

    const schedulePosition = () => {
      if (!frame) frame = window.requestAnimationFrame(updatePosition);
    };
    const resizeObserver = new ResizeObserver(schedulePosition);
    resizeObserver.observe(terminal);

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const currentShift = Number.parseFloat(cta.style.getPropertyValue('--scroll-shift')) || 0;
      const availableTravel = Math.max(
        0,
        terminal.getBoundingClientRect().bottom - cta.getBoundingClientRect().bottom + currentShift,
      );
      const nextProgress = Math.min(1, Math.max(0, scrollY / 140));
      const nextShift = availableTravel * nextProgress;

      if (desktop.matches && !reducedMotion.matches && nextShift > currentShift + 0.5) {
        terminal.style.setProperty('--cta-trail-opacity', '1');
        window.clearTimeout(trailHideTimer);
        trailHideTimer = window.setTimeout(hideTrail, 300);
      } else {
        hideTrail();
      }

      schedulePosition();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', schedulePosition);
    desktop.addEventListener('change', schedulePosition);
    reducedMotion.addEventListener('change', schedulePosition);
    void document.fonts.ready.then(schedulePosition);
    schedulePosition();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', schedulePosition);
      desktop.removeEventListener('change', schedulePosition);
      reducedMotion.removeEventListener('change', schedulePosition);
      resizeObserver.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      hideTrail();
      cta.style.removeProperty('--scroll-shift');
      trailProperties.forEach((property) => terminal.style.removeProperty(property));
    };
  }, []);

  return (
    <section id="profile" ref={heroRef} className="hero window" aria-labelledby="hero-title">
      <TitleBar title="nikchester@portfolio:~" lang={lang} />
      <div className="hero-grid window-body">
        <div className="hero-terminal">
          <p className="role">{content.hero.role}</p>
          <h1 id="hero-title">{protectEnglishHeading(content.hero.name, lang)}</h1>
          <div className="hero-lead"><HtmlBlock html={leadHtml} /></div>
          <div className="hero-details"><HtmlBlock html={detailsHtml} /></div>
          <div className="hero-cta-trail" aria-hidden="true">
            {['--cta-trail-1', '--cta-trail-2', '--cta-trail-3', '--cta-trail-4'].map((position) => (
              <span
                className="telegram-cta telegram-cta-ghost"
                key={position}
                style={{ top: `var(${position})` }}
              >
                <TelegramCtaContent lang={lang} />
              </span>
            ))}
          </div>
          <TelegramCta lang={lang} label={content.hero.ctaLabel} />
        </div>
        <div className="hero-visual">
          <button
            type="button"
            className={`photo-window ${showAnsi ? 'show-ansi' : ''}`}
            onClick={() => setShowAnsi((value) => !value)}
            aria-pressed={showAnsi}
          >
            <span className="photo-stack">
              <img className="photo-original" src={siteConfig.photo} alt={text.photoAlt} width={480} height={640} />
              <img className="photo-ansi" src={siteConfig.ansiPhoto} alt="" aria-hidden="true" width={480} height={640} />
            </span>
          </button>
          <HeroStatus lang={lang} />
        </div>
      </div>
    </section>
  );
}

function WorkGrid({ content, lang }: { content: PageContent; lang: Language }) {
  const text = labels[lang];
  const [expanded, setExpanded] = useState(false);
  const [mobileLimit, setMobileLimit] = useState(false);
  const firstRevealedHeading = useRef<HTMLHeadingElement>(null);
  const collapsedLimit = mobileLimit ? 2 : 4;
  const visibleWork = expanded ? content.work : content.work.slice(0, collapsedLimit);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 780px)');
    const updateLimit = () => setMobileLimit(query.matches);
    updateLimit();
    query.addEventListener('change', updateLimit);
    return () => query.removeEventListener('change', updateLimit);
  }, []);

  useEffect(() => {
    if (expanded) firstRevealedHeading.current?.focus();
  }, [expanded]);

  return (
    <section id="work" aria-label={text.work}>
      <div className="work-grid">
        {visibleWork.map((item, index) => {
          const paragraphs = readCaseParagraphs(item.html);
          const featured = item.slug === 'portal-restore';
          const firstRevealed = expanded && index === collapsedLimit;

          return (
            <article className={`project-card${featured ? ' featured' : ''}`} key={item.slug}>
              <div className="project-titlebar">
                <span className="file-icon" aria-hidden="true">&gt;</span>
                <span>{`cases/${String(index + 1).padStart(2, '0')}-${item.slug}.yaml`}</span>
                <span className="project-priority">{item.priority === 'primary' ? text.priorityPrimary : text.prioritySecondary}</span>
              </div>
              <div className="manifest-head">
                <h2 ref={firstRevealed ? firstRevealedHeading : undefined} tabIndex={firstRevealed ? -1 : undefined}>
                  {protectEnglishHeading(item.title, lang)}
                </h2>
                {paragraphs.filter(({ label }) => !label).map(({ text: summary }) => (
                  <p className="case-summary" key={summary}>{summary}</p>
                ))}
              </div>
              <dl className="manifest-body">
                {paragraphs.filter(({ label }) => label).map((entry) => (
                  <div key={entry.label}>
                    <dt>{entry.label}</dt>
                    <dd>{entry.text}</dd>
                  </div>
                ))}
                <div>
                  <dt>{text.yamlStack}:</dt>
                  <dd>{item.stack}</dd>
                </div>
              </dl>
              <div className="project-footer">
                {item.url ? <a className="text-action case-project" href={item.url}>{text.openProject}</a> : null}
                {item.caseUrl ? <a className="text-action case-details" href={item.caseUrl}>{text.caseDetails}</a> : null}
                {!item.url && !item.caseUrl ? <span className="case-note">{text.internalCase}</span> : null}
                {item.redditUrl ? <a className="text-action" href={item.redditUrl}>{text.openRedditPost}</a> : null}
              </div>
            </article>
          );
        })}
      </div>
      {!expanded && content.work.length > visibleWork.length ? (
        <div className="show-more-row">
          <button className="text-action show-more-cases" type="button" onClick={() => setExpanded(true)}>
            {text.showMoreCases}
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      ) : null}
    </section>
  );
}

const marketplaces = [
  { name: 'Fiverr', url: siteConfig.fiverrUrl },
  { name: 'Upwork', url: siteConfig.upworkUrl },
  { name: 'Kwork', url: siteConfig.kworkUrl },
] as const;

function FreelancePanel({ content, lang }: { content: PageContent; lang: Language }) {
  const text = labels[lang];

  return (
    <Window title={text.freelance} lang={lang} id="freelance" className="freelance-window" pathName="contact">
      <div className="contact-columns">
        <section className="contact-copy" aria-labelledby="contact-help-title">
          <h2 id="contact-help-title">{content.freelance.title}</h2>
          <HtmlBlock html={content.freelance.html} />
        </section>
        <section className="contact-copy" aria-labelledby="contact-approach-title">
          <h2 id="contact-approach-title">{content.approach.title}</h2>
          <HtmlBlock html={content.approach.html} />
        </section>
      </div>
      <div className="freelance-actions">
        <TelegramCta lang={lang} label={text.contactViaTelegram} descriptionId="freelance-prompt" />
        <div id="freelance-prompt" className="freelance-prompt">
          <HtmlBlock html={content.contact.html} />
        </div>
        <div className="text-link-row">
          {marketplaces.map(({ name, url }) => (
            <a href={url} key={name} aria-label={`${text.contactVia} ${name}`}>{name}</a>
          ))}
          <ContactPanel content={content} lang={lang} />
        </div>
      </div>
    </Window>
  );
}

function CvPanel({ lang }: { lang: Language }) {
  const text = labels[lang];
  return (
    <section id="cv" className="window cv-window" aria-labelledby="cv-title">
      <h2 id="cv-title" className="titlebar">{text.cv}</h2>
      <div className="window-body text-link-row">
        <a className="cv-download" href={siteConfig.cv.en}>{text.downloadEn}</a>
        <a className="cv-download" href={siteConfig.cv.ru}>{text.downloadRu}</a>
      </div>
    </section>
  );
}

function ContactPanel({ content, lang }: { content: PageContent; lang: Language }) {
  const text = labels[lang];
  return (
    <section id="contact" className="text-link-row" aria-label={content.contact.title}>
      <a href={`mailto:${siteConfig.email}`}>{text.email}</a>
      <a href={siteConfig.githubUrl}>{text.github}</a>
      <a href={siteConfig.linkedinUrl}>{text.linkedin}</a>
    </section>
  );
}

const personalPhotos = [
  { id: '05z-IS_ngwg', width: 1200, height: 675, en: 'Two people talking on a street at night', ru: 'Двое разговаривают на ночной улице' },
  { id: '2L0ORaAKgx0', width: 960, height: 1200, en: 'Glowing green pharmacy cross at night', ru: 'Светящийся зелёный крест аптеки ночью' },
  { id: '5PKc7f5hDIw', width: 1200, height: 675, en: 'Two people in a blurred night portrait', ru: 'Размытый ночной портрет двух людей' },
  { id: 'JpK5EtUQah4', width: 1200, height: 800, en: 'Black-and-white portrait of a person in a hood', ru: 'Чёрно-белый портрет человека в капюшоне' },
  { id: 'uGF6z7LMopU', width: 960, height: 1200, en: 'Two people walking under streetlights', ru: 'Двое идут по улице под фонарями' },
  { id: 'LTx4bvZOVhU', width: 1200, height: 800, en: 'Concert crowd in front of an orange-lit stage', ru: 'Зрители перед сценой в оранжевом свете' },
  { id: 'WNYLmGeXMjA', width: 1200, height: 800, en: 'Portrait of a person with blue hair and glasses', ru: 'Портрет человека с синими волосами и в очках' },
] as const;

function MusicPanel({ lang }: { lang: Language }) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const coverTitle = 'Radiohead - Let Down. Cover';
  const coverId = siteConfig.youtubeCoverId;

  useEffect(() => {
    if (playing) player.current?.focus();
  }, [playing]);

  return (
    <Window title="~/personal/music" lang={lang} id="personal/music" className="personal-window music-window">
      <div className="music-card">
        {playing ? (
          <iframe
            className="personal-cover"
            ref={player}
            src={`https://www.youtube-nocookie.com/embed/${coverId}?autoplay=1`}
            title={coverTitle}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            className="personal-cover cover-preview"
            aria-label={`${labels[lang].playCover}: ${coverTitle}`}
            onClick={() => setPlaying(true)}
          >
            <img src="/assets/cover-let-down.webp" width="960" height="540" alt="" loading="lazy" />
            <span aria-hidden="true" className="cover-play" />
          </button>
        )}
        <h2><a href={`https://youtu.be/${coverId}`}>{coverTitle}</a></h2>
      </div>
      <div className="personal-link-grid">
        <a className="text-action" href={siteConfig.youtubeUrl}>{lang === 'en' ? 'More on my YouTube' : 'Больше на моём YouTube'}</a>
      </div>
    </Window>
  );
}

function PersonalPanel({ lang }: { lang: Language }) {
  return (
    <section id="personal" aria-labelledby="personal-title">
      <header className="personal-section-intro">
        <h2 id="personal-title">{lang === 'ru' ? 'Вне работы' : 'Outside work'}</h2>
        <p>{lang === 'ru'
          ? 'Мои фотографии, музыкальные каверы и личные работы по дизайну.'
          : 'My photography, music covers, and personal design projects.'}</p>
      </header>
      <Window title="~/personal/photo" lang={lang} id="personal/photo" className="personal-window">
        <div className="personal-photos">
          {personalPhotos.map((photo) => (
            <a
              className={photo.height > photo.width ? 'portrait-photo' : undefined}
              href={`https://unsplash.com/photos/${photo.id}`}
              key={photo.id}
            >
              <img
                src={`/assets/photography/${photo.id}.webp`}
                alt={photo[lang]}
                width={photo.width}
                height={photo.height}
                loading="lazy"
              />
              <span className="photo-link-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <div className="personal-link-grid">
          <a className="text-action" href={siteConfig.unsplashUrl}>{lang === 'en' ? 'More on my Unsplash' : 'Больше на моём Unsplash'}</a>
        </div>
      </Window>
      <div className="personal-media">
        <MusicPanel lang={lang} />
        <Window title="~/personal/design" lang={lang} id="personal/design" className="personal-window personal-design">
          {siteConfig.behanceProjects.map((project) => (
            <a className="design-project" href={project.url} key={project.url}>
              <img src={project.cover} width={project.width} height={project.height} alt="" loading="lazy" />
              <span>{project.title[lang]}</span>
            </a>
          ))}
          <a className="text-action design-link" href={siteConfig.behanceUrl}>
            {lang === 'en' ? 'More on my Behance' : 'Больше на моём Behance'}
          </a>
        </Window>
        <figure className="personal-quote">
          <blockquote>
            <p>{lang === 'ru'
              ? '«Я не люблю себя, когда я трушу»'
              : '“I don’t like myself when I lose my nerve.”'}</p>
          </blockquote>
          <figcaption>
            {lang === 'ru' ? 'Владимир Высоцкий' : 'Vladimir Vysotsky'},{' '}
            <cite>{lang === 'ru' ? '«Я не люблю»' : 'I Don’t Like'}</cite>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const navItems = [
  ['profile', 'profile'],
  ['proof', 'proof'],
  ['stack', 'commandStack'],
  ['work', 'work'],
  ['freelance', 'freelance'],
  ['personal', 'personal'],
] as const;

function useActiveSection() {
  const [activeId, setActiveId] = useState('profile');
  const clickedOverrideUntil = useRef(0);

  useEffect(() => {
    const sectionIds = navItems.map(([id]) => id);

    const updateForBottom = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const nearBottom = scrollBottom >= document.documentElement.scrollHeight - 8;
      if (nearBottom) setActiveId(sectionIds[sectionIds.length - 1]);
    };

    window.addEventListener('scroll', updateForBottom, { passive: true });
    window.addEventListener('resize', updateForBottom);
    updateForBottom();

    if (!('IntersectionObserver' in window)) return undefined;
    const sections = navItems.map(([id]) => document.getElementById(id)).filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver((entries) => {
      if (Date.now() < clickedOverrideUntil.current) return;
      const scrollBottom = window.scrollY + window.innerHeight;
      if (scrollBottom >= document.documentElement.scrollHeight - 8) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target.id) setActiveId(visible.target.id);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] });

    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateForBottom);
      window.removeEventListener('resize', updateForBottom);
    };
  }, []);

  const setClickedActiveId = (id: string) => {
    clickedOverrideUntil.current = Date.now() + 900;
    setActiveId(id);
  };

  return { activeId, setClickedActiveId };
}

function SideNav({ lang }: { lang: Language }) {
  const text = labels[lang];
  const { activeId, setClickedActiveId } = useActiveSection();

  return (
    <nav className="side-nav" aria-label={text.sections}>
      <span className="side-nav-title">{text.sections}</span>
      {navItems.map(([id, key]) => (
        <a key={id} href={`#${id}`} className={activeId === id ? 'active' : ''} onClick={() => setClickedActiveId(id)}>{text[key]}</a>
      ))}
    </nav>
  );
}

function MobileNav({
  lang,
  auto,
  setLang,
}: {
  lang: Language;
  auto: boolean;
  setLang: (lang: Language) => void;
}) {
  const text = labels[lang];
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const { activeId, setClickedActiveId } = useActiveSection();

  return (
    <nav className="mobile-nav" aria-label={text.sections} onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="mobile-nav-header">
        <button
          ref={toggle}
          className="mobile-nav-toggle"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {open
              ? <path d="m3 3 10 10M13 3 3 13" />
              : <path d="M2 4h12M2 8h12M2 12h12" />}
          </svg>
          <span>{text.sections}</span>
        </button>
        <div className="mobile-language-options" role="group" aria-label={text.language}>
          <button type="button" lang="en" aria-label="English" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
          <button type="button" lang="ru" aria-label="Русский" aria-pressed={lang === 'ru'} onClick={() => setLang('ru')}>Русский</button>
        </div>
      </div>
      {auto ? <span className="lang-hint mobile-lang-hint" role="note">{text.langAuto}</span> : null}
      {open ? (
        <div className="mobile-nav-links">
          {navItems.map(([id, key]) => (
            <a key={id} href={`#${id}`} className={activeId === id ? 'active' : ''} onClick={() => { setClickedActiveId(id); setOpen(false); }}>{text[key]}</a>
          ))}
        </div>
      ) : null}
    </nav>
  );
}

function LanguageSwitch({ lang, auto, setLang }: {
  lang: Language;
  auto: boolean;
  setLang: (lang: Language) => void;
}) {
  const text = labels[lang];
  return (
    <div className="language-switch" role="group" aria-labelledby="language-title">
      <span className="language-title" id="language-title">{text.language}</span>
      <div className="language-options">
        <button type="button" lang="en" aria-label="English" title="English" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
          <svg aria-hidden="true" viewBox="0 0 24 16">
            <path fill="#214676" d="M0 0h24v16H0z" />
            <path stroke="#fff" strokeWidth="4" d="m0 0 24 16M24 0 0 16" />
            <path stroke="#c8102e" strokeWidth="1.5" d="m0 0 24 16M24 0 0 16" />
            <path stroke="#fff" strokeWidth="6" d="M12 0v16M0 8h24" />
            <path stroke="#c8102e" strokeWidth="3" d="M12 0v16M0 8h24" />
          </svg>
        </button>
        <button type="button" lang="ru" aria-label="Русский" title="Русский" aria-pressed={lang === 'ru'} onClick={() => setLang('ru')}>
          <svg aria-hidden="true" viewBox="0 0 24 16">
            <path fill="#fff" d="M0 0h24v16H0z" />
            <path fill="#0039a6" d="M0 5.333h24v10.667H0z" />
            <path fill="#d52b1e" d="M0 10.667h24V16H0z" />
          </svg>
        </button>
      </div>
      {auto ? <span className="lang-hint" role="note">{text.langAuto}</span> : null}
    </div>
  );
}

function updateHead(lang: Language) {
  const { name, role } = siteContent[lang].hero;
  const title = `${name} - ${role}`;
  const description = lang === 'en' ? siteConfig.description : 'Разрабатываю, запускаю и сопровождаю сервисы для бизнеса. Настраиваю мониторинг, автоматический откат обновлений и проверяю восстановление из резервных копий.';

  document.documentElement.lang = lang;
  document.title = title;

  for (const [name, value] of [
    ['description', description],
    ['og:title', title],
    ['og:description', description],
  ]) {
    const selector = name.startsWith('og:') ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    const element = document.querySelector<HTMLMetaElement>(selector);
    if (element) element.content = value;
  }
}

function installAnalytics() {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (window.location.hostname !== new URL(siteConfig.siteUrl).hostname) return;
  if (!id || document.querySelector(`[src*="${id}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);

  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });
  window.gtag('event', 'page_view', {
    page_location: window.location.href,
    page_path: window.location.pathname,
    page_title: document.title,
  });
}

export function App() {
  const [{ lang, auto }, setLanguageChoice] = useState(detectLanguage);
  const [compactNavigation, setCompactNavigation] = useState(() => window.matchMedia('(max-width: 1179px)').matches);
  const content = siteContent[lang] as PageContent;
  const text = labels[lang];

  const setLang = (next: Language) => {
    storeLanguage(next);
    setLanguageChoice({ lang: next, auto: false });
  };

  useEffect(() => updateHead(lang), [lang]);
  useEffect(() => installAnalytics(), []);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 1179px)');
    const updateNavigationMode = () => setCompactNavigation(query.matches);
    query.addEventListener('change', updateNavigationMode);
    return () => query.removeEventListener('change', updateNavigationMode);
  }, []);

  return (
    <main className="desktop-shell">
      <div className="page-navigation">
        <SideNav lang={lang} />
        <MobileNav lang={lang} auto={auto && compactNavigation} setLang={setLang} />
        <LanguageSwitch lang={lang} auto={auto && !compactNavigation} setLang={setLang} />
      </div>
      <Hero content={content} lang={lang} />
      <div className="window-row evidence-row">
        <Window title={content.proof.title} lang={lang} id="proof" className="proof-window log-window" status={text.terminalReady}>
          <h2>{content.proof.title}</h2>
          <HtmlBlock html={content.proof.html} />
        </Window>
        <div className="evidence-sidebar">
          <Window title={text.stack} lang={lang} id="stack" className="stack-window control-panel-window">
            <HtmlBlock html={content.stack.html} />
          </Window>
          <CvPanel lang={lang} />
        </div>
      </div>
      <WorkGrid content={content} lang={lang} />
      <FreelancePanel content={content} lang={lang} />
      <PersonalPanel lang={lang} />
    </main>
  );
}
