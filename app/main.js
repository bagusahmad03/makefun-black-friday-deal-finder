// Router + controls for the deal board. Hash routes: "#/" is the board, "#/deal/<id>" is one deal.
// window.__shotReady tells the screenshot step when a view has actually painted.

import { deals } from "./data.js";
import { renderList, renderDetail, renderMissing, pctOff, saved } from "./views.js";

const root = document.getElementById("app");

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { query: "", category: "all", store: "all", sort: "off" };

function filtered() {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => pctOff(b) - pctOff(a) || a.price - b.price,
    save: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    title: (a, b) => a.title.localeCompare(b.title),
  };
  return list.sort(by[state.sort] ?? by.off);
}

function paint(html, { keepSearchFocus = false } = {}) {
  window.__shotReady = false;
  root.innerHTML = html;
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      paintList(true);
    });
    if (keepSearchFocus) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }
  const cat = document.getElementById("cat");
  if (cat) cat.addEventListener("change", () => { state.category = cat.value; paintList(false); });
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { state.store = store.value; paintList(false); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; paintList(false); });
  requestAnimationFrame(() => { window.__shotReady = true; });
}

function paintList(keepSearchFocus) {
  paint(renderList({ deals: filtered(), all: deals, ...state, categories, stores }), { keepSearchFocus });
}

function route() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/(.+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    const deal = deals.find((d) => d.id === id);
    paint(deal ? renderDetail(deal, deals) : renderMissing(id));
    window.scrollTo(0, 0);
    return;
  }
  paintList(false);
}

window.__shotReady = false;
window.addEventListener("hashchange", route);
route();
