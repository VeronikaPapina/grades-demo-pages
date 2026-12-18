const SabyShell = (() => {
  function node(tag, name, text = '') {
    const el = document.createElement(tag);
    el.className = name;
    el.textContent = text;
    return el;
  }

  function globalMenu({scheme, sections, active, portrait}) {
    const menu = node('aside', 'sidebar');
    menu.innerHTML = `<div class="sidebar__header">
      <div class="sidebar__top"><span class="sidebar__bird">&#xe9e2;</span>
        <span class="sidebar__logo"><span class="sidebar__logo-name">saby</span></span>
        <span class="sb-more"></span>
      </div>
      <div class="sidebar__bottom"><span class="sidebar__toggle"></span>
        <span class="sidebar__scheme"></span></div></div>`;
    menu.querySelector('.sidebar__scheme').textContent = scheme;
    const nav = node('nav','accordion');
    nav.ariaLabel = 'Разделы';
    for (const {title, icon, counts, branch} of sections) {
      const row = node('div','accordion__item');
      if (title === active) row.setAttribute('aria-current','page');
      const symbol = node('span','accordion__icon',icon);
      symbol.ariaHidden = 'true';
      if (icon === "calendar") symbol.innerHTML = '<span class="sb-day">21</span>';
      if (icon === "factory") symbol.innerHTML = '<svg viewBox="0 0 20 20" style="fill:none" stroke="currentColor" stroke-width=".65"><path d="M10 3H8v2L6 6 4 5 2 7l1 2-1 1H1v3h2l1 2-1 1 2 2 2-1 1 2h3v-2l2-1 2 1 2-2M5 14h14M7 14V8h7V2h3v12M13 0h4M9 10h6v4"/></svg>';
      if (!icon && portrait) {
        const img = node('img','sb-avatar');
        img.alt = '';
        img.src = portrait;
        symbol.append(img);
      }
      row.append(symbol, node('span','accordion__title',title));
      if (branch) row.append(node('span','sb-chevron','\ue9d5'));
      if (counts) {
        const group = node('span','sb-counts');
        counts.forEach(value => group.append(node('span','',value)));
        row.append(group);
      }
      nav.append(row);
    }
    menu.append(nav);
    return menu;
  }

  function navigation({items, selected, active}) {
    const nav = node('nav','sb-nav');
    nav.ariaLabel = active;
    const list = node('ul','ml ml--nav');
    for (const {title, count, branch} of items) {
      const row = node('li','ml__item');
      if (title === selected) row.setAttribute('aria-current','page');
      row.append(node('span','ml__caption',title));
      if (count != null) {
        const counter = node('span','ml__counter');
        counter.append(node('span','ml__count ml__count--secondary',count));
        row.append(counter);
      }
      if (branch) row.append(node('span','ml__arrow'));
      list.append(row);
    }
    nav.append(list);
    return nav;
  }

  function toolbar() {
    const bar = node('header','sb-toolbar');
    bar.innerHTML = '<button type="button" class="btn btn--filled btn--style-brand" aria-label="Добавить"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1V15 M1 8H15" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg></button>';
    return bar;
  }

  function services({initials, date, weekday}) {
    const panel = node('aside','sb-services');
    panel.ariaLabel = 'Сервисная панель';
    const calendar = node('span','sb-date',date);
    calendar.append(node('small','',weekday));
    panel.append(node('span','sb-user',initials), node('span','sb-settings',''),
      node('span','sb-sort','\ue9e3'), node('span','sb-note'), calendar,
      node('span','sb-call','\ue915'),node('span','sb-chat'),node('span','sb-help','?'));
    panel.querySelector(".sb-sort").innerHTML = '<svg width="18" height="16" fill="currentColor"><path d="M0 1h2v2H0zm0 5h2v2H0zM4 1h14v2H4zm0 5h14v2H4zm0 5h10l-5 5z"/></svg>';
    panel.querySelector('.sb-settings').innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M8.5.5h3l1 2.8 2.1 1.2 3-.4 1.5 2.7-2 2.1v2.2l2 2.1-1.5 2.7-3-.4-2.1 1.2-1 2.8h-3l-1-2.8-2.1-1.2-3 .4-1.5-2.7 2-2.1V8.9l-2-2.1 1.5-2.7 3 .4 2.1-1.2Z" stroke-linejoin="round"/><circle cx="10" cy="10" r="2.5"/></svg>';
    return panel;
  }

  function mount(parent, options) {
    const shell = node('div','saby-shell');
    const content = node('div','sb-content');
    shell.append(globalMenu(options),toolbar(),content,navigation(options),services(options));
    parent.replaceChildren(shell);
    return content;
  }
  return { mount, globalMenu, navigation, toolbar, services };
})();
