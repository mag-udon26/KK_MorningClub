// DOM smoke test with a minimal stub. Dummy data only, no Firebase (module script is not executed).
import fs from 'node:fs'; import assert from 'node:assert';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this._text = '';
    this.style = {}; this.attrs = {}; this.value = ''; this.disabled = false;
    this.checked = false; this.hidden = false; this.placeholder = '';
    const set = new Set();
    this.classList = {
      add: c => set.add(c), remove: c => set.delete(c),
      contains: c => set.has(c),
      toggle: (c, force) => { const on = force === undefined ? !set.has(c) : !!force; on ? set.add(c) : set.delete(c); return on; },
      _set: set,
    };
  }
  set className(v) { this.classList._set.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => this.classList._set.add(c)); }
  get className() { return [...this.classList._set].join(' '); }
  set textContent(v) { this._text = String(v ?? ''); this.children = []; }
  get textContent() { return this._text + this.children.map(c => typeof c === 'string' ? c : c.textContent).join(''); }
  set innerHTML(v) { if (v === '') { this.children = []; this._text = ''; } else throw new Error('stub innerHTML only supports clear'); }
  append(...kids) { for (const k of kids) this.children.push(k); }
  replaceChildren(...kids) { this.children = [...kids]; this._text = ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener() {}
  focus() {}
  click() { if (this.onclick) this.onclick(); }
  reset() {}
}
const byId = {};
for (const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"([^>]*)>/g)) {
  const e = new El(m[1]); e.id = m[2];
  const ph = (m[3] || '').match(/placeholder="([^"]*)"/); if (ph) e.placeholder = ph[1];
  const val = (m[3] || '').match(/\bvalue="([^"]*)"/); if (val) e.value = val[1];
  byId[m[2]] = e;
}
const mainText = html.slice(html.indexOf('<main>'), html.indexOf('</main>'))
  .replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '\n')
  .split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ nodeValue: t }));
let walkerIdx = 0;
const store = {};
const dummy = {
  name: 'まぐ', goal: '6時起き', reward: 'カフェ', targetTime: '06:00', toleranceMinutes: 30,
  habits: [{ id: 'study', emoji: '📚', name: '英語学習' }, { id: 'art', emoji: '🎨', name: 'イラスト制作' }],
  days: { 30: ['study'] }, greetings: { 30: '05:32' }, plans: {}, dailyTargets: {}, v08: true,
  months: { '2027-01': { goal: '朝散歩', reward: '本', targetTime: '06:00', toleranceMinutes: 30, days: {}, greetings: {}, plans: {}, dailyTargets: {}, stampSnapshots: {} } },
};
store['ohayou-dec26'] = JSON.stringify(dummy);
globalThis.document = {
  getElementById: id => byId[id] || (byId[id] = new El('div')),
  createElement: tag => new El(tag),
  createTextNode: t => ({ nodeValue: t, textContent: t }),
  querySelector: () => new El('main'),
  querySelectorAll: sel => sel === '[placeholder]' ? Object.values(byId).filter(e => e.placeholder) : [],
  createTreeWalker: () => ({ currentNode: null, nextNode() { this.currentNode = mainText[walkerIdx++] || null; return this.currentNode; } }),
  documentElement: {}, title: '', activeElement: null,
};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
globalThis.window = { scrollTo() {} };
globalThis.location = { search: '' };
globalThis.NodeFilter = { SHOW_TEXT: 4 };
globalThis.confirm = () => true;
globalThis.prompt = () => null;

new Function(script)();
const $ = id => byId[id];
// initial render (Dec 2026 if run then; otherwise just structure)
assert.ok($('count').textContent.includes('/'), 'count rendered: ' + $('count').textContent);
assert.ok($('calendar').children.length >= 35, 'calendar cells');
assert.ok($('hello').textContent.includes('おはよう'), 'hello button');
assert.ok($('hello').textContent.includes('Have a lovely morning.'), 'hello subtext');
assert.ok($('stamps').children.length === 2, 'stamp buttons');
assert.ok($('navLabelHome').textContent === 'マイ記録');
// month switch to Jan 2027
$('monthPicker').value = '2027-01'; $('monthPicker').onchange({ target: $('monthPicker') });
assert.equal($('goal').value, '朝散歩', 'Jan goal separate');
assert.ok($('calTitle').textContent.includes('2027'), 'Jan title');
// hello then stamp -> timeline reflects stamp pressed after greeting
$('hello').click();
assert.ok($('hello').textContent.includes('送信済み'), 'hello sent state');
const artBtn = $('stamps').children.find(b => b.textContent.includes('イラスト制作'));
artBtn.click();
$('navsocial').click();
assert.ok($('feed').textContent.includes('🎨 イラスト制作'), 'timeline stamp after hello: ' + $('feed').textContent);
assert.ok($('feed').textContent.includes('まぐ'), 'timeline name');
// EN switch
$('lang').click();
assert.ok($('calTitle').textContent.includes('January 2027'), 'EN month title: ' + $('calTitle').textContent);
assert.equal($('navLabelHome').textContent, 'My log');
assert.ok($('subcopy').textContent.includes('own pace'));
console.log('dom-smoke.mjs: all dummy-data DOM tests passed');
