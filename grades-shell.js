const registry = SabyShell.mount(document.querySelector('#stage'), {
  scheme: 'Предприятие', active: 'Сотрудники', selected: 'Грейды',
  initials: 'ДП', portrait: 'portrait.svg', date: '18', weekday: 'пт',
  sections: [
    {title:'Контакты', icon:'\ue928'},
    {title:'Задачи', icon:'\ue93c'},
    {title:'Бизнес', icon:'\ue940'},
    {title:'Производство', icon:'factory'},
    {title:'Деньги', icon:'\ue936'},
    {title:'Сотрудники', icon:'\ue938', branch:true},
    {title:'Документы', icon:'\ue93e'},
    {title:'Учет', icon:'\ue93d'},
    {title:'Отчетность', icon:'\ue92a'},
    {title:'Компании', icon:'\ue93f', branch:true},
    {title:'Маркетинг', icon:'\ue912'},
    {title:'Контакт-центр', icon:'\ue90f'},
    {title:'Календарь', icon:'calendar', branch:true},
    {title:'Пользователь'},
    {title:'Настройки', icon:'\ue92d'}
  ],
  items: [
    {title:'Сотрудники'}, {title:'Структура'}, {title:'Грейды'},
    {title:'О компании'}, {title:'Статистика'}, {title:'Штатный состав'},
    {title:'Вакансии'}, {title:'Зарплата'}, {title:'Мотивация', branch:true},
    {title:'Зоны'}, {title:'Планы'}, {title:'Документы'}, {title:'Фото'}
  ]
});

