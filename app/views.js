// views.js — renders the board (the deal grid with its toolbar) and the
// single-deal page. Pure string builders: main.js puts the HTML on the page
// and wires the controls. Every price shown comes from deals.js, and every
// percentage is computed from the two prices, so the board always adds up.

import { CHECKED_DAY } from './deals.js';
import { ANCHORS, VERDICTS, VERDICT_ORDER, discountPct, formatUsd, savedUsd, trueScore } from './verdicts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function boardStats(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + savedUsd(d), 0);
  const trueLows = deals.filter((d) => d.verdict === 'true-low').length;
  const theater = deals.filter((d) => d.verdict === 'theater').length;
  const stores = new Set(deals.map((d) => d.store)).size;
  return { totalSaved, trueLows, theater, stores };
}

export function headerHtml(deals) {
  const s = boardStats(deals);
  return `
  <header class="masthead">
    <div class="mast-top">
      <a class="brand" href="#/">
        <span class="brand-tag">TRUE&nbsp;TICKET</span>
        <span class="brand-sub">the Black Friday honesty board</span>
      </a>
      <p class="mast-note">Graded from the sales floor by the Floor Manager —<br/>fourteen seasons of Black Fridays, zero patience for fake anchors.</p>
    </div>
    <div class="stat-strip">
      <div class="stat"><strong>${deals.length}</strong><span>deals checked</span></div>
      <div class="stat"><strong>${s.stores}</strong><span>stores</span></div>
      <div class="stat"><strong>${formatUsd(Math.round(s.totalSaved))}</strong><span>honest savings on the board</span></div>
      <div class="stat"><strong>${s.trueLows}</strong><span>true lows</span></div>
      <div class="stat"><strong>${s.theater}</strong><span>price theater</span></div>
    </div>
    <p class="checked-line">Every price on this board was found and checked on <strong>${esc(CHECKED_DAY)}</strong> (ICT) — on the store's own page, or in the named source on each ticket. Prices move; the grades are dated with them.</p>
  </header>`;
}

export function toolbarHtml(state, deals) {
  const categories = ['All', ...new Set(deals.map((d) => d.category))];
  const stores = ['All stores', ...new Set(deals.map((d) => d.store))];
  const chips = categories
    .map((c) => `<button class="chip${state.category === c ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join('');
  const storeOpts = stores
    .map((s) => `<option value="${esc(s)}"${state.store === s ? ' selected' : ''}>${esc(s)}</option>`)
    .join('');
  const verdictOpts = ['All grades', ...VERDICT_ORDER.map((v) => VERDICTS[v].label)]
    .map((v) => `<option value="${esc(v)}"${state.verdict === v ? ' selected' : ''}>${esc(v)}</option>`)
    .join('');
  const discountOpts = [
    ['0', 'Any discount'],
    ['25', '25% off or more'],
    ['40', '40% off or more'],
    ['50', '50% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.minDiscount === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  const sortOpts = [
    ['score', 'Floor Manager\u2019s order (True Score)'],
    ['pct', 'Biggest % off'],
    ['saved', 'Biggest $ saved'],
    ['priceAsc', 'Lowest price'],
    ['priceDesc', 'Highest price'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `
  <section class="toolbar">
    <div class="tool-row">
      <label class="search-box">
        <span class="search-label">Search the board</span>
        <input id="q" type="search" placeholder="Try \u201cOLED\u201d, \u201cSony\u201d, \u201cLEGO\u201d\u2026" value="${esc(state.query)}" />
      </label>
      <label class="honest-toggle">
        <input id="honestOnly" type="checkbox"${state.honestOnly ? ' checked' : ''} />
        <span>Hide the theater<small>TRUE LOW + REAL DEAL only</small></span>
      </label>
    </div>
    <div class="tool-row chips" id="chips">${chips}</div>
    <div class="tool-row selects">
      <label>Store <select id="storeSel">${storeOpts}</select></label>
      <label>Grade <select id="verdictSel">${verdictOpts}</select></label>
      <label>Discount <select id="discountSel">${discountOpts}</select></label>
      <label>Sort <select id="sortSel">${sortOpts}</select></label>
    </div>
  </section>`;
}

export function dealCardHtml(deal) {
  const v = VERDICTS[deal.verdict];
  const pct = discountPct(deal);
  return `
  <article class="card verdict-${deal.verdict}">
    <div class="card-top">
      <span class="store-chip">${esc(deal.store)}</span>
      <span class="cat-chip">${esc(deal.category)}</span>
      <span class="score-chip" title="True Score: the board's own grade, weighing the verdict, the real dollars and the anchor's honesty">TRUE SCORE ${trueScore(deal)}</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <div class="price-row">
      <span class="price">${formatUsd(deal.price)}</span>
      <span class="usual">${formatUsd(deal.usual)}</span>
      <span class="pct">-${pct}%</span>
    </div>
    <p class="save-line">You save ${formatUsd(savedUsd(deal))} against the usual price</p>
    <div class="stamp stamp-${deal.verdict}">${v.label}<small>${esc(v.short)}</small></div>
    <p class="anchor-line">${esc(ANCHORS[deal.anchor].label)}</p>
    <p class="note">${esc(deal.note)}</p>
    <p class="meta">Checked ${esc(deal.checked)} · price read at ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn-store" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} \u2192</a>
      <a class="btn-detail" href="#/deal/${deal.id}">The full grade</a>
    </div>
  </article>`;
}

export function boardHtml(state, visible) {
  const cards = visible.map(dealCardHtml).join('');
  const empty = `<div class="empty"><h3>Nothing on the board matches that.</h3><p>Loosen a filter — or accept the Floor Manager's ruling: some hunts come home empty, and an honest empty board beats a padded one.</p></div>`;
  return `
  <main>
    <p class="result-line">${visible.length} of the checked deals on the board</p>
    <section class="grid">${visible.length ? cards : empty}</section>
    <section class="method">
      <h2>How the Floor Manager grades</h2>
      <div class="method-grid">
        ${VERDICT_ORDER.map((k) => `<div class="method-cell verdict-${k}"><h3>${VERDICTS[k].label}</h3><p>${esc(VERDICTS[k].blurb)}</p></div>`).join('')}
      </div>
      <p class="method-note">The rule of the house: a discount is only as honest as the price it is cut from. Every grade names its evidence on the ticket — cross-store floors, tracked history, or the anchor's own behaviour — so you can argue with the grade and check the working. Prices were checked on ${esc(CHECKED_DAY)} and can change or sell out; the store's page is the final word.</p>
    </section>
  </main>`;
}

export function detailHtml(deal) {
  const v = VERDICTS[deal.verdict];
  const pct = discountPct(deal);
  return `
  <main class="detail verdict-${deal.verdict}">
    <p class="crumb"><a href="#/">\u2190 Back to the board</a></p>
    <div class="detail-head">
      <span class="store-chip">${esc(deal.store)}</span>
      <span class="cat-chip">${esc(deal.category)}</span>
      <span class="score-chip">TRUE SCORE ${trueScore(deal)} / 100</span>
    </div>
    <h2 class="detail-name">${esc(deal.name)}</h2>
    <div class="detail-main">
      <div class="detail-price-box">
        <div class="price-row big">
          <span class="price">${formatUsd(deal.price)}</span>
          <span class="usual">${formatUsd(deal.usual)}</span>
          <span class="pct">-${pct}%</span>
        </div>
        <p class="save-line">You save ${formatUsd(savedUsd(deal))} against the usual price</p>
        <div class="stamp stamp-${deal.verdict} big-stamp">${v.label}<small>${esc(v.short)}</small></div>
        <a class="btn-store big-btn" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} \u2192</a>
        <p class="meta">Checked ${esc(deal.checked)} · price read at ${esc(deal.source)}</p>
      </div>
      <div class="detail-why">
        <h3>Why this grade</h3>
        <p class="why-grade"><strong>${v.label}.</strong> ${esc(v.blurb)}</p>
        <h3>The evidence</h3>
        <p>${esc(deal.evidence)}</p>
        <h3>The anchor</h3>
        <p><strong>${esc(ANCHORS[deal.anchor].label)}.</strong> ${esc(ANCHORS[deal.anchor].blurb)}</p>
        <h3>From the sales floor</h3>
        <p class="why-note">${esc(deal.note)}</p>
      </div>
    </div>
  </main>`;
}

export function notFoundHtml() {
  return `
  <main class="detail">
    <p class="crumb"><a href="#/">\u2190 Back to the board</a></p>
    <h2 class="detail-name">That ticket is not on the board.</h2>
    <p>It may have sold out, or the link is wrong. The board itself is one click back.</p>
  </main>`;
}

export function footerHtml() {
  return `
  <footer class="foot">
    <p><strong>TRUE TICKET</strong> — an independent honesty board. Not affiliated with any store named here; links go to the stores' own pages and carry no affiliate code.</p>
    <p>Grades are one veteran grader's judgement, each with its evidence printed on the ticket. Prices checked ${esc(CHECKED_DAY)} (ICT); a store's live page outranks this board the moment they disagree.</p>
  </footer>`;
}
