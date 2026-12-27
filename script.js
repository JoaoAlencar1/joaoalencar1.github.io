const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.textContent = isOpen ? '×' : '☰';
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
    document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
  });
});

document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => {
    const modal = document.getElementById(button.dataset.open);
    if (modal) modal.showModal();
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close-modal').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('calendarButton').addEventListener('click', () => {
  const events = [
    ['Santa Missa', '20261228'],
    ['Solenidade de Santa Maria, Mãe de Deus', '20270101']
  ];
  const icsDate = date => `${date.slice(0,4)}${date.slice(4,6)}${date.slice(6,8)}`;
  const entries = events.map((event, index) =>
    `BEGIN:VEVENT\nUID:dom-joao-${index}@apostolado.local\nDTSTAMP:${icsDate('20261227')}T120000Z\nDTSTART;VALUE=DATE:${icsDate(event[1])}\nSUMMARY:${event[0]}\nDESCRIPTION:Horário e local a confirmar.\nEND:VEVENT`
  ).join('\n');
  const calendar = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Dom Joao Alencar//Agenda//PT-BR\n${entries}\nEND:VCALENDAR`;
  const blob = new Blob([calendar], {type:'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'agenda-dom-joao-alencar.ics'; a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('contactButton').addEventListener('click', () => {
  window.open('https://www.instagram.com/dom.joaoalencar/', '_blank');
});

// Atualiza o destaque da navegação conforme a seção visível.
const sections = document.querySelectorAll('main section[id]');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    }
  });
}, {rootMargin:'-35% 0px -55% 0px'});
sections.forEach(section => observer.observe(section));/* =========================================
   MODO CLARO E MODO ESCURO
   ========================================= */

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

// Recupera a preferência salva pelo visitante.
const savedTheme = localStorage.getItem('domJoaoTheme');

// Aplica o tema escolhido.
function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);

  const isDark = theme === 'dark';

  themeIcon.textContent = isDark ? '☀' : '☾';

  themeToggle.setAttribute(
    'aria-label',
    isDark ? 'Ativar modo claro' : 'Ativar modo escuro'
  );

  themeToggle.setAttribute(
    'title',
    isDark ? 'Ativar modo claro' : 'Ativar modo escuro'
  );
}

// Se houver preferência salva, utiliza-a.
// Caso contrário, começa no modo claro.
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

// Alterna entre os dois temas ao clicar no botão.
themeToggle.addEventListener('click', () => {
  const currentTheme = document.body.getAttribute('data-theme');

  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

  applyTheme(newTheme);

  // Guarda a escolha para a próxima visita.
  localStorage.setItem('domJoaoTheme', newTheme);
});

/* =====================================
   PESQUISA INTERNA DO SITE
   ===================================== */

const searchToggle = document.getElementById('searchToggle');
const searchPanel = document.getElementById('searchPanel');
const searchInput = document.getElementById('siteSearchInput');
const searchForm = document.getElementById('siteSearchForm');
const searchResults = document.getElementById('searchResults');
const closeSearch = document.getElementById('closeSearch');

// Abre e fecha a pesquisa.
searchToggle.addEventListener('click', () => {
  searchPanel.hidden = !searchPanel.hidden;

  if (!searchPanel.hidden) {
    searchInput.focus();
  }
});

// Fecha a pesquisa.
closeSearch.addEventListener('click', () => {
  searchPanel.hidden = true;
  searchInput.value = '';
  searchResults.innerHTML = '';
});

// Remove acentos para facilitar as pesquisas.
function normalizeSearch(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Realiza a pesquisa.
searchForm.addEventListener('submit', event => {
  event.preventDefault();

  const query = normalizeSearch(searchInput.value.trim());

  searchResults.innerHTML = '';

  if (query.length < 2) {
    searchResults.textContent =
      'Digite pelo menos duas letras para pesquisar.';
    return;
  }

  const sections = document.querySelectorAll('main section[id]');
  const terms = query.split(/\s+/);

  const matches = [];

  sections.forEach(section => {
    const content = normalizeSearch(section.innerText);

    const matchingTerms = terms.filter(term =>
      content.includes(term)
    );

    if (matchingTerms.length === terms.length) {
      const heading = section.querySelector('h1, h2, h3');

      matches.push({
        id: section.id,
        title: heading ? heading.innerText : section.id,
        content: section.innerText.replace(/\s+/g, ' ').trim()
      });
    }
  });

  if (matches.length === 0) {
    searchResults.textContent =
      'Nenhum resultado encontrado. Tente outras palavras.';
    return;
  }

  const resultTitle = document.createElement('p');
  resultTitle.textContent =
    matches.length + ' resultado(s) encontrado(s):';

  searchResults.appendChild(resultTitle);

  matches.forEach(match => {
    const link = document.createElement('a');
    link.className = 'search-result';
    link.href = '#' + match.id;

    const title = document.createElement('strong');
    title.textContent = match.title;

    const description = document.createElement('small');
    description.textContent =
      match.content.substring(0, 150) + '...';

    link.appendChild(title);
    link.appendChild(description);

    link.addEventListener('click', () => {
      searchPanel.hidden = true;
    });

    searchResults.appendChild(link);
  });
});
