'use strict';
// Separate document gives the vendor a fresh initialization on every page visit.
const ids = [...new Set(new URLSearchParams(location.search).getAll('id'))]
  .filter(id => /^[a-f0-9]{32}$/.test(id));
const root = document.getElementById('widgets');
const status = document.getElementById('status');
for (const [index, id] of ids.entries()) {
  const section = document.createElement('section');
  if (ids.length > 1) {
    const heading = document.createElement('h2');
    heading.textContent = `Расписание ${index + 1}`;
    section.append(heading);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.id = id;
  button.className = 'ledokat-widget-3-btn ledokat-widget-3-btn_style_1';
  button.style.backgroundColor = '#03a9f4';
  button.textContent = 'Онлайн запись и оплата';
  const schedule = document.createElement('div');
  schedule.dataset.id = id;
  schedule.className = 'ledokat-widget-3-schedule';
  section.append(button, schedule);
  root.append(section);
}
if (ids.length) {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://ledokat.ru/js/widget/3/main.js';
  const timer = setTimeout(() => {
    status.textContent = 'Расписание загружается дольше обычного. Подождите немного или обновите страницу.';
  }, 15000);
  script.onload = () => {
    clearTimeout(timer);
    status.textContent = '';
    status.hidden = true;
  };
  script.onerror = () => {
    clearTimeout(timer);
    status.textContent = 'Не удалось загрузить расписание. Проверьте подключение к интернету и обновите страницу.';
  };
  document.body.append(script);
} else {
  status.textContent = 'Для этой страницы не указан виджет.';
}
