const SITE_CONFIG = Object.freeze({
  submissionUrl: 'http://82.156.200.221:8008/',
  submissionConfirmed: false,
  textPreferenceKey: 'military-big-data-forum:text-size'
});

const header = document.querySelector('header');
const menu = document.querySelector('#menu');
if (menu && header) menu.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menu.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('[data-submission-link]').forEach(link => { link.href = SITE_CONFIG.submissionUrl; link.dataset.confirmed = String(SITE_CONFIG.submissionConfirmed); });

const sizeToggle = document.querySelector('#size-toggle');
const setLargeText = large => {
  document.body.classList.toggle('larger', large);
  if (sizeToggle) {
    sizeToggle.setAttribute('aria-pressed', String(large));
    sizeToggle.textContent = large ? '标准版' : '大字版';
  }
  try { localStorage.setItem(SITE_CONFIG.textPreferenceKey, large ? 'large' : 'standard'); } catch (error) {}
};
let savedSize = 'standard';
try { savedSize = localStorage.getItem(SITE_CONFIG.textPreferenceKey) || 'standard'; } catch (error) {}
setLargeText(savedSize === 'large');
if (sizeToggle) sizeToggle.addEventListener('click', () => setLargeText(!document.body.classList.contains('larger')));

document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
  if (header) header.classList.remove('menu-open');
  if (menu) menu.setAttribute('aria-expanded', 'false');
}));

const currentPage = document.body.dataset.page || 'home';
document.querySelectorAll('nav a[data-page]').forEach(link => {
  if (link.dataset.page === currentPage) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
});

const topics = [...document.querySelectorAll('#topics details[id^="topic-"]')];
const query = document.querySelector('#topic-query');
let indexLinks = [...document.querySelectorAll('[data-topic-link]')];
let noResults = document.querySelector('.topic-no-results');
if (query && !noResults) { noResults = document.createElement('p'); noResults.className = 'topic-no-results'; noResults.setAttribute('role','status'); noResults.hidden = true; noResults.textContent = '\u672a\u627e\u5230\u5339\u914d\u8bae\u9898'; query.closest('.topics-tools')?.after(noResults); }
let clearSearch = document.querySelector('#clear-topic-search');
if (query && !clearSearch) { clearSearch = document.createElement('button'); clearSearch.id = 'clear-topic-search'; clearSearch.type = 'button'; clearSearch.textContent = '\u6e05\u7a7a\u641c\u7d22'; clearSearch.hidden = true; query.closest('.topics-tools')?.querySelector('.topic-actions')?.prepend(clearSearch); }
const normalize = value => value.toLowerCase().replace(/\s/g, '');
const filterTopics = () => {
  const keyword = normalize(query?.value || '');
  let visibleCount = 0;
  topics.forEach(topic => {
    const match = !keyword || normalize(topic.textContent).includes(keyword);
    topic.hidden = !match;
    if (match) { visibleCount += 1; if (keyword) topic.open = true; }
  });
  document.querySelectorAll('#topics .tracks > article').forEach(article => {
    const visible = [...article.querySelectorAll('details[id^="topic-"]')].some(topic => !topic.hidden);
    article.hidden = !visible;
  });
  indexLinks.forEach(link => { const target = document.getElementById(link.dataset.topicLink); link.hidden = !target || target.hidden; });
  document.querySelectorAll('.topic-index-group').forEach(group => {group.hidden = ![...group.querySelectorAll('[data-topic-link]')].some(link => !link.hidden);});
  if (noResults) noResults.hidden = visibleCount !== 0;
  if (clearSearch) clearSearch.hidden = !keyword;
};
if (query) query.addEventListener('input', filterTopics);
clearSearch?.addEventListener('click', () => { if (query) { query.value = ''; filterTopics(); query.focus(); } });
document.querySelector('#expand-all')?.addEventListener('click', () => topics.forEach(topic => { if (!topic.hidden) topic.open = true; }));
document.querySelector('#collapse-all')?.addEventListener('click', () => topics.forEach(topic => { topic.open = false; }));

const topicsPage = document.body.dataset.page === 'topics';
if (topicsPage) {
  const topicDetails = [...document.querySelectorAll('#topics details[id^="topic-"]')];
  indexLinks.forEach(link => link.addEventListener('click', event => {
    const detail = document.getElementById(link.dataset.topicLink);
    if (!detail) return;
    event.preventDefault();
    if (query?.value && detail.hidden) { query.value = ''; filterTopics(); }
    detail.open = true;
    history.pushState(null, '', '#' + detail.id);
    detail.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
  }));
  topicDetails.forEach(detail => { detail.open = true; });
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll('[data-topic-link]').forEach(link => link.classList.toggle('is-current', link.dataset.topicLink === entry.target.id));
    });
  }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 }) : null;
  if (observer) topicDetails.forEach(detail => observer.observe(detail));
  const hashId = window.location.hash.replace(/^#/, '');
  const hashTarget = hashId ? document.getElementById(hashId) : null;
  if (hashTarget && hashTarget.matches('details[id^="topic-"]')) {
    if (query?.value) { query.value = ''; filterTopics(); }
    hashTarget.hidden = false;
    hashTarget.open = true;
    window.setTimeout(() => hashTarget.scrollIntoView({ behavior: 'auto', block: 'start' }), 0);
  }
}

document.querySelectorAll('[data-copy-text]').forEach(button => button.addEventListener('click', async () => {
  const value = button.dataset.copyText || '';
  const status = button.closest('.contact-grid, .contact-page')?.querySelector('.copy-status');
  try {
    await navigator.clipboard.writeText(value);
    const original = button.textContent; button.textContent = '\u5df2\u590d\u5236';
    if (status) status.textContent = `\u5df2\u590d\u5236 ${value}`;
    window.setTimeout(() => { button.textContent = original; }, 1500);
  } catch (error) { if (status) status.textContent = '\u590d\u5236\u5931\u8d25\uff0c\u8bf7\u624b\u52a8\u9009\u62e9\u7535\u8bdd\u53f7\u7801\u3002'; }
}));
filterTopics();

const topicIndexToggle = document.querySelector('.topic-index-toggle');
if (topicIndexToggle) topicIndexToggle.addEventListener('click', () => {
  const index = document.querySelector('.topic-index');
  const collapsed = index?.classList.toggle('is-collapsed') || false;
  topicIndexToggle.setAttribute('aria-expanded', String(!collapsed));
});

const openFragment = () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details[id^="topic-"]')) {
    if (query?.value) { query.value = ''; filterTopics(); }
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  }
};
window.addEventListener('hashchange',openFragment);
if (!topicsPage) openFragment();
document.addEventListener('keydown',event => {
  if(event.key === 'Escape' && header?.classList.contains('menu-open')) {
    header.classList.remove('menu-open'); menu?.setAttribute('aria-expanded','false'); menu?.focus();
  }
});
