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
  alert('O canal de contato ainda precisa ser configurado. Edite o botão no arquivo script.js para inserir seu e-mail ou link oficial.');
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
sections.forEach(section => observer.observe(section));
