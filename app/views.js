// Rendering for the deal board: list view (search + filters + sort) and one detail page per deal.
// All deal text is escaped before it enters HTML. Pure functions of the data — no clocks, no randomness —
// so the same input always renders the same page.

export function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function money(n) {
  return "$" + Number(n).toFixed(2).replace(/\.00$/, "");
}

export function pctOff(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.max(0, deal.was - deal.price);
}

function checkedLabel(iso) {
  // "2026-11-28T02:00:00Z" -> "Checked 28 Nov 2026, 02:00 UTC"
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `Checked ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

function dealCard(deal) {
  const off = pctOff(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="badge-off">−${off}%</span>
      <span class="card-cat">${esc(deal.category)}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <p class="card-store">at <strong>${esc(deal.store)}</strong></p>
    <p class="card-price"><span class="price-now">${money(deal.price)}</span> <s class="price-was">${money(deal.was)}</s></p>
    <p class="card-save">You save ${money(saved(deal))}</p>
    <div class="card-actions">
      <a class="btn btn-ghost" href="#/deal/${esc(deal.id)}">Details</a>
      <a class="btn btn-buy" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(deal.store)} ↗</a>
    </div>
  </article>`;
}

export function renderList({ deals, all, query, category, store, sort, categories, stores }) {
  const totalSave = all.reduce((sum, d) => sum + saved(d), 0);
  const best = [...all].sort((a, b) => pctOff(b) - pctOff(a))[0];
  const catOptions = [`<option value="all">All categories</option>`]
    .concat(categories.map((c) => `<option value="${esc(c)}"${c === category ? " selected" : ""}>${esc(c)}</option>`))
    .join("");
  const storeOptions = [`<option value="all">All stores</option>`]
    .concat(stores.map((s) => `<option value="${esc(s)}"${s === store ? " selected" : ""}>${esc(s)}</option>`))
    .join("");
  const sortOptions = [
    ["off", "Biggest % off"],
    ["save", "Biggest $ saving"],
    ["low", "Price: low to high"],
    ["high", "Price: high to low"],
    ["title", "Title A–Z"],
  ]
    .map(([v, label]) => `<option value="${v}"${v === sort ? " selected" : ""}>${label}</option>`)
    .join("");

  const cards = deals.length
    ? deals.map(dealCard).join("")
    : `<p class="empty">No deals match that search. Try a shorter word, or clear the filters.</p>`;

  return `
  <section class="hero">
    <p class="hero-kicker">Black Friday weekend · Fri 27 – Mon 30 Nov 2026</p>
    <h1>Deals worth opening a new tab for.</h1>
    <p class="hero-sub">${all.length} hand-checked deals across ${stores.length} stores. Biggest cut right now: <strong>${esc(best.title)}</strong> at −${pctOff(best)}%. Combined savings on this board: <strong>${money(totalSave)}</strong>.</p>
  </section>
  <section class="controls" aria-label="Search and filter deals">
    <label class="searchbox">
      <span class="sr-only">Search deals</span>
      <input id="q" type="search" placeholder="Search deals — LEGO, vacuum…" value="${esc(query)}" autocomplete="off">
    </label>
    <label class="selectbox"><span>Category</span><select id="cat">${catOptions}</select></label>
    <label class="selectbox"><span>Store</span><select id="store">${storeOptions}</select></label>
    <label class="selectbox"><span>Sort</span><select id="sort">${sortOptions}</select></label>
  </section>
  <p class="resultline" role="status">Showing ${deals.length} of ${all.length} deals</p>
  <section class="grid">${cards}</section>`;
}

export function renderDetail(deal, all) {
  const off = pctOff(deal);
  const related = all
    .filter((d) => d.id !== deal.id && d.category === deal.category)
    .slice(0, 3);
  const relatedHtml = related.length
    ? `<section class="related"><h2>More ${esc(deal.category)} deals</h2><div class="grid">${related.map(dealCard).join("")}</div></section>`
    : "";
  return `
  <nav class="crumbs"><a href="#/">← All deals</a></nav>
  <article class="detail">
    <div class="detail-head">
      <span class="badge-off big">−${off}%</span>
      <span class="card-cat">${esc(deal.category)} · ${esc(deal.store)}</span>
    </div>
    <h1>${esc(deal.title)}</h1>
    <p class="detail-price"><span class="price-now huge">${money(deal.price)}</span> <s class="price-was">${money(deal.was)}</s></p>
    <p class="card-save">You save ${money(saved(deal))} against the usual price</p>
    <dl class="facts">
      <div><dt>Store</dt><dd>${esc(deal.store)}</dd></div>
      <div><dt>Category</dt><dd>${esc(deal.category)}</dd></div>
      <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
      <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
      <div><dt>Price checked</dt><dd>${esc(checkedLabel(deal.checked))}</dd></div>
      <div><dt>Read from</dt><dd>${esc(deal.source)}</dd></div>
    </dl>
    <p class="detail-note">Black Friday prices move fast and stock is limited. The price above is what the source showed when it was checked — open the store page to confirm before you buy.</p>
    <a class="btn btn-buy big" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">View this deal at ${esc(deal.store)} ↗</a>
  </article>
  ${relatedHtml}`;
}

export function renderMissing(id) {
  return `
  <nav class="crumbs"><a href="#/">← All deals</a></nav>
  <section class="detail">
    <h1>That deal is not on the board</h1>
    <p>No deal with the address “${esc(id)}” exists here. It may have sold out and been removed.</p>
    <a class="btn btn-buy" href="#/">Browse all deals</a>
  </section>`;
}
