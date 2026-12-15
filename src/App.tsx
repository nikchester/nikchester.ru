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
    casesShown: 'Cases shown',
    menu: 'Menu',
    showMoreCases: 'Show more cases',
    stack: 'Stack',
    cv: 'CV',
    getInTouch: 'Get in touch',
    downloadEn: 'Download EN CV',
    downloadRu: 'Download RU CV',
    email: 'Email',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    freelance: 'Get in touch',
    contactVia: 'Contact via',
    contactViaTelegram: 'Contact via Telegram',
    caseDetails: 'Case details',
    personal: 'Personal',
    playCover: 'Play cover',
    openProject: 'Open project',
    openRedditPost: 'Reddit post',
    photoTitle: 'photo.jpg',
    photoAlt: 'Nikita Chaturov',
    terminalReady: 'diagnostics complete / ready for contact',
    commandProfile: './whoami',
    commandProof: './healthcheck --summary',
    commandWork: 'ls cases/*.yaml',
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
    casesShown: 'Кейсов показано',
    menu: 'Меню',
    showMoreCases: 'Показать ещё кейсы',
    stack: 'Стек',
    cv: 'Резюме',
    getInTouch: 'Связаться со мной',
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
    openProject: 'Открыть проект',
    openRedditPost: 'Пост на Reddit',
    photoTitle: 'photo.jpg',
    photoAlt: 'Никита Чатуров',
    terminalReady: 'Готов к работе',
    commandProfile: './whoami',
    commandProof: './healthcheck --summary',
    commandWork: 'ls cases/*.yaml',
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
  return `~/${id === 'work' ? 'cases' : id}`;
}

function TitleBar({
  title,
  lang,
  titleId,
}: {
  title: string;
  lang: Language;
  titleId?: string;
}) {
  return (
    <div className="titlebar">
      <span id={titleId}>{protectEnglishHeading(title, lang)}</span>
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
  showPath = true,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
  status?: string;
  lang: Language;
  showPath?: boolean;
}) {
  const headingId = `${id ?? title.replace(/\W+/g, '-').toLowerCase()}-title`;
  const path = showPath ? sectionPath(id) : '';

  return (
    <section id={id} className={`window ${className}`} aria-labelledby={headingId}>
      <TitleBar title={path || title} lang={lang} titleId={headingId} />
      <div className="window-body">{children}</div>
      {status ? <div className="statusbar">{status}</div> : null}
    </section>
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
  const [tapToggleEnabled, setTapToggleEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointerMode = () => setTapToggleEnabled(!query.matches);
    updatePointerMode();
    query.addEventListener('change', updatePointerMode);
    return () => query.removeEventListener('change', updatePointerMode);
  }, []);

  return (
    <section id="profile" className="hero window" aria-labelledby="hero-title">
      <TitleBar title="nikchester@portfolio:~" lang={lang} />
      <div className="hero-grid window-body">
        <div className="hero-terminal">
          <h1 id="hero-title">{protectEnglishHeading(content.hero.name, lang)}</h1>
          <p className="role">{content.hero.role}</p>
          <HtmlBlock html={content.hero.html} />
          <div className="actions">
            <a className="button primary" href={siteConfig.telegramUrl}>{content.hero.ctaLabel}</a>
            <a className="button" href="#work">{content.hero.secondaryLabel}</a>
          </div>
        </div>
        <figure
          className={`photo-window ${showAnsi ? 'show-ansi' : ''}`}
          onClick={() => {
            if (tapToggleEnabled) setShowAnsi((value) => !value);
          }}
          tabIndex={0}
        >
          <figcaption className="mini-titlebar">{text.photoTitle}</figcaption>
          <div className="photo-stack">
            <img className="photo-original" src={siteConfig.photo} alt={text.photoAlt} width={480} height={480} />
            <img className="photo-ansi" src={siteConfig.ansiPhoto} alt="" aria-hidden="true" width={480} height={480} />
          </div>
        </figure>
      </div>
    </section>
  );
}

function WorkGrid({ content, lang }: { content: PageContent; lang: Language }) {
  const text = labels[lang];
  const [expanded, setExpanded] = useState(false);
  const [mobileLimit, setMobileLimit] = useState(false);
  const collapsedLimit = mobileLimit ? 2 : 4;
  const visibleWork = expanded ? content.work : content.work.slice(0, collapsedLimit);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 780px)');
    const updateLimit = () => setMobileLimit(query.matches);
    updateLimit();
    query.addEventListener('change', updateLimit);
    return () => query.removeEventListener('change', updateLimit);
  }, []);
  return (
    <Window
      title={text.work}
      lang={lang}
      id="work"
      className="work-window explorer-window"
      status={`${text.casesShown}: ${visibleWork.length}/${content.work.length}`}
    >
      <div className="work-grid">
        {visibleWork.map((item, index) => {
          const paragraphs = readCaseParagraphs(item.html);
          const featured = item.slug === 'portal-restore';

          return (
            <article className={`project-card${featured ? ' featured' : ''}`} key={item.slug}>
              <div className="project-titlebar">
                <span className="file-icon" aria-hidden="true">&gt;</span>
                <span>{`cases/${String(index + 1).padStart(2, '0')}-${item.slug}.yaml`}</span>
                <span className="project-priority">{item.priority === 'primary' ? text.priorityPrimary : text.prioritySecondary}</span>
              </div>
              <div className="manifest-head">
                <h3>{protectEnglishHeading(item.title, lang)}</h3>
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
              <div className={`project-footer${item.url && item.caseUrl ? ' paired-case-actions' : ''}`}>
                {item.url ? <a className="button small case-project" href={item.url}>{text.openProject}</a> : null}
                {item.caseUrl ? <a className={`button small case-details${featured ? ' primary' : ''}`} href={item.caseUrl}>{text.caseDetails}</a> : null}
                {!item.url && !item.caseUrl ? <span className="case-note">{text.internalCase}</span> : null}
                {item.redditUrl ? <a className="button small" href={item.redditUrl}>{text.openRedditPost}</a> : null}
              </div>
            </article>
          );
        })}
      </div>
      {!expanded && content.work.length > visibleWork.length ? (
        <div className="show-more-row">
          <button className="button" type="button" onClick={() => setExpanded(true)}>{text.showMoreCases}</button>
        </div>
      ) : null}
    </Window>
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
    <Window title={text.getInTouch} lang={lang} id="freelance" className="freelance-window terminal-window" showPath={false}>
      <h2>{content.freelance.title}</h2>
      <HtmlBlock html={content.freelance.html} />
      <div className="freelance-prompt">
        <HtmlBlock html={content.contact.html} />
      </div>
      <div className="freelance-actions">
        <a className="button primary" href={siteConfig.telegramUrl}>{text.contactViaTelegram}</a>
        <div className="marketplace-links">
          {marketplaces.map(({ name, url }) => (
            <a href={url} key={name} aria-label={`${text.contactVia} ${name}`}>{name}</a>
          ))}
        </div>
      </div>
      <div className="freelance-resources">
        <CvPanel lang={lang} />
        <ContactPanel content={content} lang={lang} />
      </div>
    </Window>
  );
}

function CvPanel({ lang }: { lang: Language }) {
  const text = labels[lang];
  return (
    <section id="cv" aria-labelledby="cv-title">
      <h3 id="cv-title">{text.cv}</h3>
      <div className="link-list">
        <a className="button" href={siteConfig.cv.en}>{text.downloadEn}</a>
        <a className="button" href={siteConfig.cv.ru}>{text.downloadRu}</a>
      </div>
    </section>
  );
}

function ContactPanel({ content, lang }: { content: PageContent; lang: Language }) {
  const text = labels[lang];
  return (
    <section id="contact" aria-labelledby="contact-title">
      <h3 id="contact-title">{content.contact.title}</h3>
      <div className="link-list">
        <a className="button" href={`mailto:${siteConfig.email}`}>{text.email}</a>
        <a className="button" href={siteConfig.githubUrl}>{text.github}</a>
        <a className="button" href={siteConfig.linkedinUrl}>{text.linkedin}</a>
      </div>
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
      <h2><a href={`https://youtu.be/${coverId}`}>{coverTitle}</a></h2>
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
      <div className="personal-link-grid">
        <a className="button" href={siteConfig.youtubeUrl}>{lang === 'en' ? 'YouTube / covers' : 'YouTube / каверы'}</a>
      </div>
    </Window>
  );
}

function PersonalPanel({ lang }: { lang: Language }) {

  return (
    <div id="personal">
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
            </a>
          ))}
        </div>
        <div className="personal-link-grid">
          <a className="button" href={siteConfig.unsplashUrl}>{lang === 'en' ? 'Unsplash / photos' : 'Unsplash / фото'}</a>
        </div>
      </Window>
      <div className="personal-media">
        <MusicPanel lang={lang} />
        <Window title="~/personal/design" lang={lang} id="personal/design" className="personal-window">
          {siteConfig.behanceProjects.map((project) => (
            <a className="design-project" href={project.url} key={project.url}>
              <img src={project.cover} width={project.width} height={project.height} alt="" loading="lazy" />
              <span>{project.title[lang]}</span>
            </a>
          ))}
          <a className="button design-link" href={siteConfig.behanceUrl}>
            Behance <span aria-hidden="true">↗</span>
          </a>
        </Window>
      </div>
    </div>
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

function MobileNav({ lang }: { lang: Language }) {
  const text = labels[lang];
  const [open, setOpen] = useState(false);
  const { activeId, setClickedActiveId } = useActiveSection();

  return (
    <nav className="mobile-nav" aria-label={text.sections}>
      <button className="button" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{text.sections}</button>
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
  const content = siteContent[lang] as PageContent;
  const text = labels[lang];

  const setLang = (next: Language) => {
    storeLanguage(next);
    setLanguageChoice({ lang: next, auto: false });
  };

  useEffect(() => updateHead(lang), [lang]);
  useEffect(() => installAnalytics(), []);

  return (
    <main className="desktop-shell">
      <div className="page-navigation">
        <SideNav lang={lang} />
        <MobileNav lang={lang} />
        <LanguageSwitch lang={lang} auto={auto} setLang={setLang} />
      </div>
      <Hero content={content} lang={lang} />
      <div className="window-row evidence-row">
        <Window title={content.proof.title} lang={lang} id="proof" className="proof-window terminal-window log-window" status={text.terminalReady}>
          <h2>{content.proof.title}</h2>
          <HtmlBlock html={content.proof.html} />
        </Window>
        <Window title={text.stack} lang={lang} id="stack" className="stack-window control-panel-window">
          <HtmlBlock html={content.stack.html} />
        </Window>
      </div>
      <WorkGrid content={content} lang={lang} />
      <FreelancePanel content={content} lang={lang} />
      <PersonalPanel lang={lang} />
    </main>
  );
}
