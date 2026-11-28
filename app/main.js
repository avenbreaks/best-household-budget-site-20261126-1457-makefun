// Router DompetKeluarga: hash route ke lima halaman, tautan nav ikut aktif.

import {
  renderDashboard, renderBudget, renderTransactions, renderGoals, renderReport,
} from './views.js';

const root = document.getElementById('app');
const links = [...document.querySelectorAll('nav.main a')];

const routes = {
  '/': renderDashboard,
  '/anggaran': renderBudget,
  '/transaksi': renderTransactions,
  '/tujuan': renderGoals,
  '/laporan': renderReport,
};

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  return routes[path] ? path : '/';
}

function render() {
  const path = currentRoute();
  routes[path](root);
  links.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + path);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
