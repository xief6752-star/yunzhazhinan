const filterButtons = [...document.querySelectorAll('.filter-chip')];
const resourceCards = [...document.querySelectorAll('.resource-card')];
const emptyState = document.querySelector('#empty-state');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((chip) => chip.classList.toggle('selected', chip === button));
    const filter = button.dataset.filter;
    let visible = 0;
    resourceCards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
      if (show) visible += 1;
    });
    emptyState.hidden = visible > 0;
  });
});

const dialog = document.querySelector('#search-dialog');
const searchInput = document.querySelector('#site-search');
const searchResults = document.querySelector('#search-results');
const searchHint = document.querySelector('#search-hint');
const searchable = [...document.querySelectorAll('[data-search]')].map((item) => ({
  title: item.querySelector('h3, .search-title, td:first-child strong')?.textContent.trim() || item.textContent.trim(),
  description: item.querySelector('p, .search-description, td:nth-child(2)')?.textContent.trim() || '',
  keywords: item.dataset.search || '',
  href: item.getAttribute('href') || (item.id ? `#${item.id}` : '#directory'),
}));

function renderResults(query = '') {
  const term = query.trim().toLocaleLowerCase();
  const results = term
    ? searchable.filter((item) => `${item.title} ${item.description} ${item.keywords}`.toLocaleLowerCase().includes(term)).slice(0, 6)
    : searchable.slice(0, 4);
  searchHint.textContent = term ? `搜索结果 · ${results.length}` : '热门入口';
  searchResults.replaceChildren();
  if (!results.length) {
    const empty = document.createElement('div');
    empty.className = 'search-empty';
    empty.textContent = '没有找到相关内容，试试「VPS」或「新手」。';
    searchResults.append(empty);
    return;
  }
  results.forEach((item) => {
    const link = document.createElement('a');
    link.className = 'search-result';
    link.href = item.href;
    const text = document.createElement('div');
    const title = document.createElement('b');
    const description = document.createElement('small');
    title.textContent = item.title;
    description.textContent = item.description;
    text.append(title, description);
    const arrow = document.createElement('span');
    arrow.textContent = '↗';
    link.append(text, arrow);
    link.addEventListener('click', () => dialog.close());
    searchResults.append(link);
  });
}

document.querySelector('#search-open').addEventListener('click', () => {
  renderResults();
  dialog.showModal();
  searchInput.focus();
});
searchInput.addEventListener('input', () => renderResults(searchInput.value));
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelector('.theme-toggle').addEventListener('click', (event) => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  event.currentTarget.setAttribute('aria-label', isDark ? '切换浅色模式' : '切换深色模式');
  try { localStorage.setItem('stackwise-theme', isDark ? 'dark' : 'light'); } catch { /* Theme still works when storage is unavailable. */ }
});
try {
  if (localStorage.getItem('stackwise-theme') === 'dark') document.body.classList.add('dark');
} catch { /* The page remains usable without local storage. */ }

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));
