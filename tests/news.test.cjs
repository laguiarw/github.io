/* Run with: node --test tests/news.test.cjs. No packages are required. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const dataSource = fs.readFileSync(path.join(root, 'news-data.js'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'news.js'), 'utf8');
const dataContext = {window: {}};
vm.runInNewContext(dataSource, dataContext);
const entries = JSON.parse(JSON.stringify(dataContext.window.newsEntries));
const categories = ['Talks', 'Organized Events', 'Grants', 'Publications', 'Research visits', 'Professional Appointments', 'Media'];

// Small DOM adapter for deterministic interaction tests of the real renderer.
// Browser layout and native details behavior are outside this adapter's scope.
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.listeners = {}; this.open = false; }
  append(...nodes) {
    nodes.forEach(node => { node.parent = this; this.children.push(node); });
  }
  replaceChildren(...nodes) {
    this.children.forEach(node => {node.parent = null;});
    this.children = [];
    this._text = '';
    this.append(...nodes);
  }
  set textContent(value) { this._text = value; this.children = []; }
  get textContent() {return (this._text || '') + this.children.map(node => node.textContent).join('');}
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  click() { if (!this.disabled) this.listeners.click?.(); }
  closest(tag) { for (let node = this.parent; node; node = node.parent) if(node.tag === tag) return node; return null; }
  scrollIntoView() { this.scrolled = true; }
}
const walk = node => [node, ...node.children.flatMap(walk)];
const hasClass = (node, name) => node.className?.split(' ').includes(name);
function render(date = '2026-12-26', hash = '', sourceEntries = entries, homeOnly = false) {
  class Clock extends Date {
    constructor(...args) {super(...(args.length ? args : [date + 'T12:00:00']));}
  }
  const archive = new Element('div'), recent = new Element('div');
  const listeners = {};
  const document = {
    createElement: tag => new Element(tag),
    createTextNode: text => {const node = new Element('#text'); node.textContent=text; return node;},
    querySelector: selector => selector === '[data-recent-news]' ? recent : homeOnly ? null : archive,
    getElementById: id => walk(archive).find(node => node.id === id)
  };
  const location = {hash};
  vm.runInNewContext(renderer, {
    window: {newsEntries: sourceEntries, addEventListener: (event, fn) => {listeners[event]=fn;}},
    document, location, Date: Clock, Intl
  });
  const find = name => walk(archive).filter(node => hasClass(node, name));
  return {
    archive, recent, find, location, listeners, document,
    button: text => walk(archive).find(node => node.tag === 'button' && node.textContent === text),
    articles: () => find('news-entry'),
    archiveArticles: () => find('news-year').flatMap(walk).filter(node => node.tag === 'article'),
    group: name => find(name)[0]
  };
}

test('data has valid categories, stable IDs, dates, links and local images', () => {
  assert(entries.length > 0);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
  for (const entry of entries) {
    assert(categories.includes(entry.category), entry.id);
    if (entry.category === 'Talks') {
      assert.match(entry.title, /^(Seminar talk|Workshop presentation|Conference presentation|Presentation|Talk) at /, entry.id);
      assert.equal(entry.description,undefined);
    }
    assert.match(entry.date, /^\d{4}(?:-\d{2})?(?:-\d{2})?$/);
    if(entry.endDate) assert(entry.endDate >= entry.date);
    for (const link of entry.links) assert(['https:', 'http:'].includes(new URL(link.url).protocol));
    if (entry.image) assert(fs.existsSync(path.join(root, entry.image.src)));
    for (const logo of [entry.logo,...(entry.additionalLogos || [])].filter(Boolean)) {
      assert(logo.alt,entry.id+' logo alt text');
      assert(fs.existsSync(path.join(root,logo.src)),entry.id+' local logo');
      const bytes=fs.readFileSync(path.join(root,logo.src));
      const svg=bytes.toString('utf8',0,2048).includes('<svg');
      const bitmap=bytes[0]===0x89 && bytes[1]===0x50 || bytes[0]===0xff && bytes[1]===0xd8 || bytes.toString('ascii',0,3)==='GIF';
      assert(svg||bitmap,logo.src+' must contain an image, not an HTML error page');
    }
  }
});

test('combined recent and upcoming section and archive contain every record exactly once', () => {
  const page = render();
  const ids = page.articles().map(node => node.id);
  assert.equal(ids.length, entries.length);
  assert.equal(new Set(ids).size, entries.length);
  const combined = walk(page.group('news-recent-upcoming')).filter(node => node.tag === 'article');
  assert.deepEqual(combined.map(node => node.id), [
    ...entries.filter(entry => entry.date.startsWith('2027')).reverse(),
    ...entries.filter(entry => entry.date >= '2026-06-26' && entry.date < '2026-12-26')
  ].map(entry => entry.id));
  assert.equal(page.find('news-status').filter(node => node.textContent === 'Forthcoming').length, 2);
  assert(page.group('news-archive').textContent.includes('ERC Consolidator Grant'));
  assert.equal(page.find('news-highlights').length,0);
  assert.equal(page.find('news-filter-group').length,1);
  assert(!page.button('2025'));
  assert.equal(page.group('news-recent-upcoming').children[0].textContent,'Recent and Upcoming Events');
  for (const year of page.find('news-year')) {
    assert.equal(year.open,false);
    const records = walk(year).filter(node=>node.tag==='article').length;
    assert.equal(walk(year).find(node=>hasClass(node,'news-year-count')).textContent, `${records} ${records === 1 ? 'entry' : 'entries'}`);
  }
  assert.equal(page.find('news-photo').length,1);
  assert(page.find('news-photo')[0].textContent.includes('June 2026'));
});

test('talks show a title and preserved links without a description in the archive or homepage', () => {
  const page=render();
  for(const entry of entries.filter(entry=>entry.category==='Talks')) {
    const node=page.document.getElementById(entry.id);
    const paragraphs=walk(node).filter(child=>child.tag==='p');
    assert(paragraphs.every(child=>hasClass(child,'news-links')));
    assert.deepEqual(walk(node).filter(child=>child.tag==='a').map(link=>link.href),entry.links.map(link=>link.url));
  }
  const homepageTalks=page.recent.children.filter(node=>entries.some(entry=>entry.category==='Talks' && node.textContent.includes(entry.title)));
  assert(homepageTalks.length > 0);
  assert(homepageTalks.every(node=>walk(node).every(child=>child.tag!=='p')));
  assert(entries.find(entry=>entry.date==='2026-11-18').title.includes('Firms, Innovation, Regulation, Markets, and Strategy (FIRMS) Seminar'));
  assert(entries.find(entry=>entry.date==='2024-04-23').title.includes('Institute for Strategy, Technology and Organization (ISTO)'));
});

test('More info opens a separate tab and supplied logos display on full news entries', () => {
  const page=render();
  const infoLinks=walk(page.archive).filter(node=>node.tag==='a' && node.textContent==='More info');
  assert(infoLinks.length>0);
  for(const link of infoLinks) {
    assert.equal(link.target,'_blank');
    assert.equal(link.rel,'noopener noreferrer');
    assert(link.attributes['aria-label'].includes('opens in a new tab'));
  }
  for(const entry of entries) {
    const node=page.document.getElementById(entry.id);
    const logos=walk(node).filter(child=>hasClass(child,'news-logo'));
    const sources=[entry.logo,...(entry.additionalLogos || [])].filter(Boolean);
    if (!sources.length) {
      assert.equal(logos.length,0,entry.id);
      continue;
    }
    assert.equal(logos.length,sources.length,entry.id);
    logos.forEach((logo,index)=>{
      assert.equal(logo.src,sources[index].src);
      assert.equal(logo.alt,sources[index].alt);
      assert.equal(Boolean(hasClass(logo,'news-logo-dark')),sources[index].tone==='dark');
      assert.equal(logo.width,90);
      assert.equal(logo.height,32);
    });
    const header=logos.length>1 ? logos[0].parent.parent : logos[0].parent;
    assert(hasClass(header,'news-entry-header'));
    assert(hasClass(header.children[0],'news-meta'));
    assert(hasClass(header.parent,'news-copy-with-logo'));
    if(entry.logo.alt==='University of Zurich') assert.equal(entry.logo.src,'assets/uzh_acronym.png');
  }
  assert.equal(walk(page.recent).filter(node=>node.tag==='img').length,0);
  assert(walk(page.recent).filter(node=>node.tag==='a').every(link=>link.textContent==='More info' ? link.target==='_blank' && link.rel==='noopener noreferrer' : !link.target));
  const overview=page.group('news-recent-upcoming');
  page.button('Talks').click();
  assert.equal(page.group('news-recent-upcoming'),overview);
  for (const node of page.archiveArticles()) {
    const entry=entries.find(entry=>entry.id===node.id);
    assert.equal(walk(node).filter(child=>hasClass(child,'news-logo')).length,
      [entry.logo,...(entry.additionalLogos || [])].filter(Boolean).length);
  }
});

test('Mannheim workshop displays both institution logos as one group in recent news and the archive', () => {
  const entry=entries.find(entry=>entry.id==='2026-10-22-digital-markets-workshop-university-of-mannheim');
  for(const date of ['2026-12-26','2027-06-26']) {
    const page=render(date);
    const node=page.document.getElementById(entry.id);
    const group=walk(node).find(child=>hasClass(child,'news-logos'));
    assert(hasClass(node,'news-entry-multiple-logos'));
    assert.deepEqual(group.children.map(logo=>logo.src),['assets/Uni-mannheim.png','assets/MaCCI-logo.png']);
    if(date==='2027-06-26') {
      page.button('Talks').click();
      assert.equal(walk(page.document.getElementById(entry.id)).filter(child=>hasClass(child,'news-logo')).length,2);
    }
  }
});

test('six-month window includes all recent records and handles month ends, ranges and partial dates', () => {
  const records = [
    ['newest','2027-03-30'], ['march','2027-03-20'], ['february','2027-02-01'],
    ['january','2027-01-03'], ['december','2026-12-01'], ['october','2026-10-01'],
    ['cutoff','2026-09-30'], ['too-old','2026-09-29'],
    ['range','2026-09-28','2026-09-30'], ['month-only','2026-09'],
    ['year-only','2026'], ['future','2027-04-02']
  ].map(([id,date,endDate])=>({id,date,...(endDate?{endDate}:{}),category:'Talks',title:id,description:id,links:[]}));
  // March 31 minus six months clamps to September 30, rather than October 1.
  const page=render('2027-03-31','',records);
  const ids=walk(page.group('news-recent-upcoming')).filter(node=>node.tag==='article').map(node=>node.id);
  assert.deepEqual(ids,['future','newest','march','february','january','december','october','cutoff','range','month-only']);
  assert.deepEqual(page.archiveArticles().map(node=>node.id),['too-old','year-only']);
  assert.equal(new Set(page.articles().map(node=>node.id)).size,records.length);
  // The next day, the September records have aged out of the rolling window.
  const next=render('2027-04-01','',records);
  assert(next.archiveArticles().some(node=>node.id==='cutoff'));
  assert(next.archiveArticles().some(node=>node.id==='range'));
  assert(next.archiveArticles().some(node=>node.id==='month-only'));
});

test('documented online talks are labeled next to their category in recent news and the archive', () => {
  const onlineDates=['2026-05-21','2024-04-03','2023-12-07','2022-04-11','2021-12-10','2021-12-03','2021-12-02'];
  assert.deepEqual(entries.filter(entry=>entry.online).map(entry=>entry.date),onlineDates);
  for(const date of ['2026-12-26','2026-06-01']) {
    const page=render(date);
    for(const entry of entries) {
      const meta=walk(page.document.getElementById(entry.id)).find(node=>hasClass(node,'news-meta'));
      assert.equal(meta.children.filter(node=>node.textContent==='Online').length,entry.online?1:0);
      if(entry.online) {
        assert(hasClass(meta.children[0],'news-category'));
        assert.equal(meta.children[1].textContent,'Online');
      }
    }
  }
});

test('media language appears beside the category without repeated prose notes', () => {
  assert(entries.some(entry => entry.category === 'Media' && entry.language));
  for (const date of ['2026-12-26', '2025-03-01']) {
    const page = render(date);
    for (const entry of entries) {
      const card = page.document.getElementById(entry.id);
      const labels = walk(card).filter(node => hasClass(node, 'news-language'));
      if (entry.category !== 'Media' || !entry.language) {
        assert.equal(labels.length, 0, entry.id);
        continue;
      }
      assert.equal(labels.length, 1, entry.id);
      assert.equal(labels[0].textContent, `In ${entry.language}`);
      assert(hasClass(labels[0], 'news-status'));
      assert(hasClass(labels[0].parent.children[0], 'news-category'));
      assert.equal(labels[0].parent.children[0].textContent, 'Media');
      assert.doesNotMatch(entry.description, /(?:article|interview) in (?:German|Spanish|French)/i);
      assert(entry.links.every(link => !/\((?:German|Spanish|French)(?:, PDF)?\)/.test(link.label)));
    }
  }
});

test('category filters sit below the Archive heading and affect only its year groups', () => {
  for (const category of categories) {
    const page=render();
    const overview=page.group('news-recent-upcoming');
    const archiveHeading=page.group('news-archive').children[0];
    const overviewIds=walk(overview).filter(node=>node.tag==='article').map(node=>node.id);
    const expected=entries.filter(entry=>!overviewIds.includes(entry.id) && entry.category===category);
    page.button(category).click();
    assert.deepEqual(page.archiveArticles().map(node=>node.id),expected.map(entry=>entry.id),category);
    assert.equal(page.group('news-recent-upcoming'),overview);
    assert.deepEqual(walk(overview).filter(node=>node.tag==='article').map(node=>node.id),overviewIds);
    assert.deepEqual(page.archive.children.map(node=>node.className),['news-group news-recent-upcoming','news-group news-archive']);
    const archiveSection=page.group('news-archive');
    assert.equal(archiveSection.children[0],archiveHeading);
    assert.equal(archiveHeading.textContent,'Archive');
    assert(hasClass(archiveSection.children[1],'news-controls'));
    assert(hasClass(archiveSection.children[2],'news-sections'));
    assert.equal(new Set(page.articles().map(node=>node.id)).size,page.articles().length);
    assert(page.find('news-year').every(node=>node.open));
    assert.equal(page.find('news-empty').length,expected.length?0:1);
    assert.equal(page.find('news-filter').filter(node=>node.attributes['aria-pressed']==='true').length,1);
    assert.equal(page.find('news-result-count')[0].textContent.split(' ')[0], String(expected.length));
    assert(!walk(archiveSection.children[2]).some(node=>node.tag==='h2'));
    assert(page.archiveArticles().every(node=>walk(node).find(child=>hasClass(child,'news-category')).attributes['data-category']===category));
  }
});

test('archive tags support multiple selections, toggling, and returning to all categories', () => {
  const page = render();
  const allIds = page.archiveArticles().map(node => node.id);
  const overview = page.group('news-recent-upcoming');
  page.button('Talks').click();
  page.button('Media').click();
  const expected = entries.filter(entry => allIds.includes(entry.id) && ['Talks', 'Media'].includes(entry.category));
  assert.deepEqual(page.archiveArticles().map(node => node.id), expected.map(entry => entry.id));
  assert.equal(page.button('Talks').attributes['aria-pressed'], 'true');
  assert.equal(page.button('Media').attributes['aria-pressed'], 'true');
  assert.equal(page.button('All').attributes['aria-pressed'], 'false');
  assert.equal(page.group('news-result-count').textContent, `${expected.length} archive entries · Talks, Media`);
  assert.equal(page.group('news-recent-upcoming'), overview);
  page.button('Talks').click();
  assert(page.archiveArticles().every(node => entries.find(entry => entry.id === node.id).category === 'Media'));
  assert.equal(page.button('Talks').attributes['aria-pressed'], 'false');
  page.button('Media').click();
  assert.deepEqual(page.archiveArticles().map(node => node.id), allIds);
  assert.equal(page.button('All').attributes['aria-pressed'], 'true');
  assert.equal(page.button('Reset filters').disabled, true);
  for (const resetLabel of ['All', 'Reset filters']) {
    page.button('Talks').click();
    page.button('Media').click();
    page.button(resetLabel).click();
    assert.deepEqual(page.archiveArticles().map(node => node.id), allIds);
    assert(page.find('news-year').every(node => !node.open));
    assert.equal(page.find('news-filter').filter(node => node.attributes['aria-pressed'] === 'true').length, 1);
  }
});

test('reset restores sections and collapsed archive defaults', () => {
  const page=render();
  page.button('Talks').click();
  const overviewIds=walk(page.group('news-recent-upcoming')).filter(node=>node.tag==='article').map(node=>node.id);
  assert.equal(page.archiveArticles().length,entries.filter(entry=>entry.category==='Talks' && !overviewIds.includes(entry.id)).length);
  page.button('Reset filters').click();
  assert.equal(page.articles().length,entries.length);
  assert(page.group('news-recent-upcoming'));
  assert(page.find('news-year').every(node=>!node.open));
  assert.equal(page.button('Reset filters').disabled,true);
});

test('events stay upcoming through their end date, then enter past news automatically', () => {
  const id=entries.find(entry=>entry.date==='2027-03-14').id;
  for(const date of ['2027-03-14','2027-03-16']) {
    const page=render(date);
    assert(walk(page.group('news-recent-upcoming')).some(node=>node.id===id));
    assert(page.document.getElementById(id).textContent.includes('In progress'));
  }
  const page=render('2027-03-17');
  assert(walk(page.group('news-recent-upcoming')).some(node=>node.id===id));
  assert(!page.document.getElementById(id).textContent.includes('Forthcoming'));
});

test('empty categories show an empty state and reset recovers the full view', () => {
  const page=render('2026-12-26','',entries.filter(entry=>entry.category!=='Media'));
  page.button('Media').click();
  assert.equal(page.archiveArticles().length,0);
  assert.equal(page.articles().length,walk(page.group('news-recent-upcoming')).filter(node=>node.tag==='article').length);
  assert(page.group('news-recent-upcoming'));
  assert.equal(page.find('news-empty').length,1);
  page.button('Reset filters').click();
  assert.equal(page.articles().length,entries.filter(entry=>entry.category!=='Media').length);
});

test('deep links open a collapsed year and remain usable after filters change', () => {
  const id=entries.find(entry=>entry.date==='2023-02-23').id;
  const page=render('2026-12-26','#'+id);
  assert(page.document.getElementById(id).closest('details').open);
  assert(page.document.getElementById(id).scrolled);
  page.button('Media').click();
  page.location.hash='#'+id;
  page.listeners.hashchange();
  assert(page.document.getElementById(id).closest('details').open);
  assert.equal(page.button('Reset filters').disabled,true);
  assert.doesNotThrow(()=>render('2026-12-26','#%invalid'));
});

test('homepage preview includes upcoming talks and events followed by three past talks and events', () => {
  const page=render('2026-12-26','',entries,true);
  const links=walk(page.recent).filter(node=>node.tag==='a');
  assert.equal(links.length,2);
  assert.deepEqual(links.map(link=>link.href), [
    ...entries.filter(entry=>entry.date.startsWith('2027')).reverse(),
    ...entries.filter(entry=>['Talks','Organized Events'].includes(entry.category) && entry.date < '2026-12-26').slice(0,3)
  ].filter(entry=>entry.homepageTitle || entry.category!=='Talks').map(entry=>entry.homepageTitle ? entry.links[0].url : 'news.html#'+entry.id));
  const talkTitles=walk(page.recent).filter(node=>node.tag==='h3' && entries.some(entry=>entry.category==='Talks' && entry.title===node.textContent));
  assert.equal(talkTitles.length,3);
  assert(talkTitles.every(node=>!walk(node).some(child=>child.tag==='a')));
  for (const entry of entries.filter(entry=>entry.homepageTitle)) {
    const node=page.recent.children.find(node=>node.textContent.includes(entry.homepageTitle));
    assert(node);
    const paragraphs=walk(node).filter(child=>child.tag==='p');
    assert.equal(paragraphs.length,1);
    assert(hasClass(paragraphs[0],'news-links'));
    assert.equal(paragraphs[0].textContent,'More info');
    assert.equal(walk(node).find(child=>child.tag==='h3').textContent,entry.homepageTitle);
    assert.equal(walk(node).find(child=>child.tag==='a').textContent,'More info');
  }
  assert.equal(page.find('news-controls').length,0);
});
