// main.js — wires the board: hash routing between the grid and a deal's page,
// and the search / filter / sort state. All filtering happens here on the
// deals in deals.js; the site loads nothing from the network.

import { DEALS } from './deals.js';
import { VERDICTS, discountPct, savedUsd, trueScore } from './verdicts.js';
import { boardHtml, detailHtml, footerHtml, headerHtml, notFoundHtml, toolbarHtml } from './views.js';

const state = {
  query: '',
  category: 'All',
  store: 'All stores',
  verdict: 'All grades',
  minDiscount: '0',
  sort: 'score',
  honestOnly: false,
};

const app = document.getElementById('app');

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.honestOnly && d.verdict !== 'true-low' && d.verdict !== 'real') return false;
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (state.verdict !== 'All grades' && VERDICTS[d.verdict].label !== state.verdict) return false;
    if (discountPct(d) < Number(state.minDiscount)) return false;
    if (q && !`${d.name} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    score: (a, b) => trueScore(b) - trueScore(a),
    pct: (a, b) => discountPct(b) - discountPct(a),
    saved: (a, b) => savedUsd(b) - savedUsd(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  }[state.sort];
  return list.sort(by);
}

function renderBoard() {
  app.innerHTML = headerHtml(DEALS) + toolbarHtml(state, DEALS) + boardHtml(state, visibleDeals()) + footerHtml();
  wireToolbar();
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  app.innerHTML = headerHtml(DEALS) + (deal ? detailHtml(deal) : notFoundHtml()) + footerHtml();
  window.scrollTo(0, 0);
}

function wireToolbar() {
  const q = document.getElementById('q');
  q.addEventListener('input', () => {
    state.query = q.value;
    refreshGrid();
  });
  document.getElementById('honestOnly').addEventListener('change', (e) => {
    state.honestOnly = e.target.checked;
    refreshGrid();
  });
  document.getElementById('chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderBoard();
    document.getElementById('q').focus();
  });
  const bind = (id, key) =>
    document.getElementById(id).addEventListener('change', (e) => {
      state[key] = e.target.value;
      refreshGrid();
    });
  bind('storeSel', 'store');
  bind('verdictSel', 'verdict');
  bind('discountSel', 'minDiscount');
  bind('sortSel', 'sort');
}

// Re-render only the grid + result count, keeping the toolbar (and the
// search box's focus and caret) exactly as the shopper left them.
function refreshGrid() {
  const fresh = document.createElement('div');
  fresh.innerHTML = boardHtml(state, visibleDeals());
  const oldMain = app.querySelector('main');
  oldMain.replaceWith(fresh.querySelector('main'));
  document.querySelectorAll('#chips .chip').forEach((chip) => {
    chip.classList.toggle('on', chip.dataset.cat === state.category);
  });
}

function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) renderDetail(m[1]);
  else renderBoard();
}

window.addEventListener('hashchange', route);
route();
