/* One local data source powers the News page and homepage preview. */
(() => {
  const categories = ['Talks', 'Organized Events', 'Grants', 'Publications', 'Research visits', 'Professional Appointments', 'Media'];
  const entries = [...(window.newsEntries || [])].sort((a, b) => b.date.localeCompare(a.date));
  const now = new Date();
  const localDate = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const today = localDate(now);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
  const lastDay = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + 1, 0).getDate();
  sixMonthsAgo.setDate(Math.min(now.getDate(), lastDay));
  const recentStart = localDate(sixMonthsAgo);
  // Bounds schedule partial dates without inventing precision in their display.
  const boundary = (date, end = false) => {
    if (date.length === 4) return `${date}-${end ? '12-31' : '01-01'}`;
    if (date.length === 7) {
      const last = new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0).getDate();
      return `${date}-${end ? last : '01'}`;
    }
    return date;
  };
  const isUpcoming = entry => boundary(entry.date) > today ||
    (['Organized Events', 'Talks'].includes(entry.category) && boundary(entry.endDate || entry.date, true) >= today);
  const past = entries.filter(entry => !isUpcoming(entry));
  const isTalkOrEvent = entry => ['Talks', 'Organized Events'].includes(entry.category);
  const recentEntries = past.filter(entry => {
    const date = entry.endDate || entry.date;
    // A year alone cannot establish that an entry falls within six months.
    return date.length > 4 && boundary(date, true) >= recentStart;
  });
  const upcoming = entries.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date));
  const homepageEntries = [...upcoming.filter(isTalkOrEvent), ...past.filter(isTalkOrEvent).slice(0, 3)];
  const archived = past;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const formatDate = value => {
    if (value.length === 4) return value;
    return new Intl.DateTimeFormat('en-GB', {
      year: 'numeric', month: 'short', ...(value.length === 10 ? {day: 'numeric'} : {}), timeZone: 'UTC'
    }).format(new Date(`${boundary(value)}T12:00:00Z`));
  };
  const dateLabel = entry => {
    if (!entry.endDate || entry.date === entry.endDate) return formatDate(entry.date);
    if (entry.date.length === 10 && entry.endDate.length === 10 && entry.date.slice(0, 7) === entry.endDate.slice(0, 7)) {
      return `${Number(entry.date.slice(8))}–${formatDate(entry.endDate)}`;
    }
    return `${formatDate(entry.date)} – ${formatDate(entry.endDate)}`;
  };
  const article = (entry, compact = false) => {
    const node = make('article', 'news-entry');
    if (!compact) node.id = entry.id;
    const timing = make('div', 'news-timing');
    const time = make('time', 'news-date', dateLabel(entry));
    time.dateTime = entry.date;
    timing.append(time);
    if (compact) {
      const doodle = make('img', 'event-doodle');
      doodle.src = entry.category === 'Talks' ? 'assets/event-microphone.svg' : 'assets/event-calendar.svg';
      doodle.alt = '';
      doodle.setAttribute('aria-hidden', 'true');
      doodle.width = 22;
      doodle.height = 25;
      timing.append(doodle);
    }
    node.append(timing);
    const logoSources = compact ? [] : [entry.logo, ...(entry.additionalLogos || [])].filter(Boolean);
    const content = make('div', `news-copy${logoSources.length ? ' news-copy-with-logo' : ''}`);
    let logo;
    if (logoSources.length) {
      const images = logoSources.map(source => {
        const image = make('img', `news-logo${source.tone === 'dark' ? ' news-logo-dark' : ''}${source.size === 'wide' ? ' news-logo-wide' : ''}${source.size === 'enlarged' ? ' news-logo-enlarged' : ''}`);
        image.src = source.src;
        image.alt = source.alt;
        image.width = 90;
        image.height = 32;
        image.loading = 'lazy';
        image.decoding = 'async';
        return image;
      });
      if (images.length === 1) logo = images[0];
      else {
        logo = make('div', 'news-logos');
        logo.append(...images);
        node.className += ' news-entry-multiple-logos';
      }
    }
    if (!compact) {
      const meta = make('div', 'news-meta');
      const category = make('span', 'news-category', entry.category);
      category.setAttribute('data-category', entry.category);
      meta.append(category);
      if (entry.online) meta.append(make('span', 'news-status', 'Online'));
      if (entry.category === 'Media' && entry.language) meta.append(make('span', 'news-status news-language', `In ${entry.language}`));
      if (!compact && isUpcoming(entry)) meta.append(make('span', 'news-status', boundary(entry.date) <= today ? 'In progress' : 'Forthcoming'));
      if (logo) {
        const header = make('div', 'news-entry-header');
        header.append(meta, logo);
        content.append(header);
      } else content.append(meta);
    }
    const title = make('h3', 'news-title');
    let homepageLinks;
    if (compact && entry.homepageTitle) {
      title.textContent = entry.homepageTitle;
      const link = make('a', '', 'More info');
      link.href = entry.links[0].url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `More info: ${entry.title} (opens in a new tab)`);
      homepageLinks = make('p', 'news-links');
      homepageLinks.append(link);
    } else if (compact && entry.category !== 'Talks') {
      const link = make('a', '', entry.title);
      link.href = `news.html#${entry.id}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${entry.title} (opens in a new tab)`);
      title.append(link);
    } else title.textContent = entry.title;
    if (compact) title.title = title.textContent;
    content.append(title);
    if (homepageLinks) content.append(homepageLinks);
    if (entry.description && (!compact || (!entry.homepageTitle && entry.category !== 'Talks'))) content.append(make('p', '', entry.description));
    if (!compact && entry.links?.length) {
      const links = make('p', 'news-links');
      entry.links.forEach((item, index) => {
        if (index) links.append(document.createTextNode(' · '));
        const link = make('a', '', item.label);
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', `${item.label}: ${entry.title} (opens in a new tab)`);
        links.append(link);
      });
      content.append(links);
    }
    if (!compact && entry.image) {
      const figure = make('figure', 'news-photo');
      const image = make('img');
      image.src = entry.image.src;
      image.alt = entry.image.alt;
      image.loading = 'lazy';
      figure.append(image);
      if (entry.image.caption) figure.append(make('figcaption', '', entry.image.caption));
      content.append(figure);
    }
    node.append(content);
    return node;
  };
  const recent = document.querySelector('[data-recent-news]');
  if (recent && entries.length) recent.replaceChildren(...homepageEntries.map(entry => article(entry, true)));
  const root = document.querySelector('[data-news-archive]');
  if (!root || !entries.length) return;
  root.replaceChildren();
  const controls = make('div', 'news-controls');
  const output = make('div', 'news-sections');
  const selectedCategories = new Set();
  let showAllEntries = false;
  const readCategories = () => {
    selectedCategories.clear();
    showAllEntries = false;
    new URL(location.href).searchParams.getAll('category').forEach(value => {
      if (value.toLowerCase() === 'all') showAllEntries = true;
      const category = categories.find(category => category.toLowerCase() === value.toLowerCase());
      if (category) selectedCategories.add(category);
    });
  };
  const updateUrl = () => {
    const url = new URL(location.href);
    url.searchParams.delete('category');
    if (showAllEntries && !selectedCategories.size) url.searchParams.append('category', 'all');
    categories.filter(category => selectedCategories.has(category)).forEach(category => url.searchParams.append('category', category.toLowerCase()));
    history.replaceState(null, '', url);
  };
  readCategories();
  const filterButtons = [];
  const filterGroup = (legend, values) => {
    const group = make('fieldset', 'news-filter-group');
    group.append(make('legend', '', legend));
    const buttons = make('div', 'news-filter-options');
    values.forEach(([value, label]) => {
      const button = make('button', 'news-filter', label);
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-controls', 'news-results');
      button.setAttribute('data-category', value);
      filterButtons.push({button, value});
      button.addEventListener('click', () => {
        showAllEntries = true;
        if (value === 'all') selectedCategories.clear();
        else if (selectedCategories.has(value)) selectedCategories.delete(value);
        else selectedCategories.add(value);
        updateUrl();
        render();
      });
      buttons.append(button);
    });
    group.append(buttons);
    controls.append(group);
  };
  filterGroup('Category', [['all', 'All'], ...categories.map(category => [category, category])]);
  const toolbar = make('div', 'news-filter-summary');
  const count = make('p', 'news-result-count');
  count.setAttribute('role', 'status');
  count.setAttribute('aria-live', 'polite');
  const reset = make('button', 'news-reset news-year-control', 'Reset filters');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    showAllEntries = false;
    selectedCategories.clear();
    updateUrl();
    render();
  });
  const collapseAll = make('button', 'news-reset news-year-control', 'Collapse all');
  collapseAll.type = 'button';
  collapseAll.setAttribute('aria-controls', 'news-results');
  collapseAll.addEventListener('click', () => {
    output.querySelectorAll('.news-year').forEach(year => { year.open = false; });
    updateYearControls();
  });
  const expandAll = make('button', 'news-reset news-year-control', 'Expand all');
  expandAll.type = 'button';
  expandAll.setAttribute('aria-controls', 'news-results');
  expandAll.addEventListener('click', () => {
    output.querySelectorAll('.news-year').forEach(year => { year.open = true; });
    updateYearControls();
  });
  function updateYearControls() {
    const years = [...output.querySelectorAll('.news-year')];
    expandAll.disabled = years.every(year => year.open);
    collapseAll.disabled = years.every(year => !year.open);
  }
  const actions = make('div', 'news-archive-actions');
  actions.append(reset, expandAll, collapseAll);
  toolbar.append(count, actions);
  controls.append(toolbar);
  output.id = 'news-results';
  const section = (title, items, className, id) => {
    if (!items.length) return;
    const group = make('section', `news-group ${className}`);
    const heading = make('h2', '', title);
    heading.id = id;
    group.setAttribute('aria-labelledby', id);
    const list = make('div', 'news-list');
    items.forEach(entry => {
      const node = article(entry);
      // Past entries have their canonical deep-link target in the archive.
      if (!isUpcoming(entry)) node.id = 'recent-' + entry.id;
      list.append(node);
    });
    group.append(heading, list);
    root.append(group);
  };
  const archive = (items, filtered) => {
    if (!items.length) return;
    const group = make('div', 'news-years');
    [...new Set(items.map(entry => entry.date.slice(0, 4)))].forEach(year => {
      const records = items.filter(entry => entry.date.startsWith(year));
      const details = make('details', 'news-year');
      details.open = filtered;
      details.addEventListener('toggle', updateYearControls);
      const summary = make('summary', 'news-year-summary');
      summary.append(make('span', 'news-year-label', year), make('span', 'news-year-count', `${records.length} ${records.length === 1 ? 'entry' : 'entries'}`));
      const list = make('div', 'news-list');
      records.forEach(entry => list.append(article(entry)));
      details.append(summary, list);
      group.append(details);
    });
    output.append(group);
  };
  function render() {
    const filtered = selectedCategories.size > 0;
    filterButtons.forEach(({button, value}) => button.setAttribute('aria-pressed', String(value === 'all' ? !filtered : selectedCategories.has(value))));
    reset.disabled = !filtered && !showAllEntries;
    output.replaceChildren();
    if (filtered) {
      const matches = archived.filter(entry => selectedCategories.has(entry.category));
      count.textContent = `${matches.length} ${matches.length === 1 ? 'entry' : 'entries'} · ${categories.filter(category => selectedCategories.has(category)).join(', ')}`;
      archive(matches, true);
      if (!matches.length) output.append(make('p', 'news-empty', 'No news matches the selected categories. Choose another category or reset the filters.'));
    } else {
      const items = archived;
      count.textContent = `${items.length} archive entries · All categories`;
      archive(items, showAllEntries);
    }
    updateYearControls();
  }
  const revealHash = () => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (!id || !entries.some(entry => entry.id === id)) return;
    let target = document.getElementById(id);
    if (!target) {
      selectedCategories.clear();
      updateUrl();
      render();
      target = document.getElementById(id);
    }
    const details = target?.closest('details');
    if (details) {
      details.open = true;
      updateYearControls();
    }
    target?.scrollIntoView();
  };
  // Keep the overview visible; category filters affect only the archive.
  section('Recent and Upcoming Events', [...upcoming, ...recentEntries], 'news-recent-upcoming', 'news-recent-upcoming-title');
  const archiveSection = make('section', 'news-group news-archive');
  const archiveHeading = make('h2', '', 'News archive');
  archiveHeading.id = 'news-archive-title';
  archiveSection.setAttribute('aria-labelledby', archiveHeading.id);
  archiveSection.append(archiveHeading, controls, output);
  root.append(archiveSection);
  render();
  revealHash();
  window.addEventListener('hashchange', revealHash);
  window.addEventListener('popstate', () => {
    readCategories();
    render();
    revealHash();
  });
})();
