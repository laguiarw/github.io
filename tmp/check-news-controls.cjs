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
  querySelector(selector) { return walk(this).find(node => hasClass(node, selector.slice(1))); }
  querySelectorAll(selector) { return walk(this).filter(node => hasClass(node, selector.slice(1))); }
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
  const location = {hash, href: 'https://example.test/news.html'+hash};
  vm.runInNewContext(renderer, {
    window: {newsEntries: sourceEntries, addEventListener: (event, fn) => {listeners[event]=fn;}},
    document, location, Date: Clock, Intl, URL, history: {replaceState(a,b,url) {location.href=String(url);}}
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


const page=render();
const expand=page.button('Expand all'), collapse=page.button('Collapse all');
assert.equal(expand.disabled,false);
assert.equal(collapse.disabled,true);
expand.click();
assert.equal(expand.disabled,true);
assert.equal(collapse.disabled,false);
const year=page.find('news-year')[0];
year.open=false; year.listeners.toggle();
assert.equal(expand.disabled,false);
assert.equal(collapse.disabled,false);
collapse.click();
assert.equal(collapse.disabled,true);
year.open=true; year.listeners.toggle();
assert.equal(collapse.disabled,false);
page.button('Talks').click();
assert.equal(expand.disabled,true);
assert.equal(collapse.disabled,false);
page.button('Reset filters').click();
assert.equal(expand.disabled,false);
assert.equal(collapse.disabled,true);
const empty=render('2026-12-26','',entries.filter(entry=>entry.category!=='Media'));
empty.button('Media').click();
assert.equal(empty.button('Expand all').disabled,true);
assert.equal(empty.button('Collapse all').disabled,true);
console.log('Passed: button states track bulk actions, manual toggles, filters, reset, and empty results.');
