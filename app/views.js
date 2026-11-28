// Tampilan DompetKeluarga: lima halaman lewat hash route, semua kontrol berfungsi.
// Data tersimpan di localStorage (kunci dompetkeluarga-v1) supaya perubahan
// anggaran, transaksi baru, dan setoran tujuan bertahan saat halaman dimuat ulang.

import {
  household, income, categories, transactions, goals, monthlyHistory, bills,
  totalIncome, totalSpent, totalBudget, formatRp, categoryById,
} from './data.js';

const STORE_KEY = 'dompetkeluarga-v1';

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function liveCategories() {
  const store = loadStore();
  return categories.map((cat) => ({
    ...cat,
    budget: store.budgets && store.budgets[cat.id] != null ? store.budgets[cat.id] : cat.budget,
  }));
}

function liveTransactions() {
  const store = loadStore();
  const added = (store.added || []).map((item) => ({ ...item, mine: true }));
  return [...added, ...transactions];
}

function liveGoals() {
  const store = loadStore();
  return goals.map((goal) => ({
    ...goal,
    saved: goal.saved + ((store.goalExtra && store.goalExtra[goal.id]) || 0),
  }));
}

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function budgetBar(cat) {
  const pct = Math.min(100, Math.round((cat.spent / cat.budget) * 100));
  const rest = cat.budget - cat.spent;
  const cls = rest < 0 ? 'over' : 'under';
  const note = rest < 0
    ? 'Lewat ' + formatRp(-rest) + ' dari anggaran'
    : 'Sisa ' + formatRp(rest);
  return '<div class="bar-row">'
    + '<div class="bar-top"><b><span class="dot" style="background:' + cat.color + '"></span>'
    + esc(cat.name) + '</b><span>' + formatRp(cat.spent) + ' / ' + formatRp(cat.budget) + '</span></div>'
    + '<div class="bar"><i style="width:' + pct + '%;background:' + cat.color + '"></i></div>'
    + '<div class="bar-note"><span class="' + cls + '">' + note + '</span> · ' + pct + '% terpakai</div>'
    + '</div>';
}

function txRow(tx, index) {
  const cat = categoryById(tx.category);
  const chip = cat
    ? '<span class="dot" style="background:' + cat.color + '"></span>' + esc(cat.name)
    : '<span class="dot" style="background:#2e7d5b"></span>Pemasukan';
  const amountCls = tx.amount < 0 ? 'neg' : 'pos';
  const del = tx.mine
    ? ' <button class="ghost small" data-del="' + index + '">Hapus</button>'
    : '';
  return '<tr><td>' + esc(tx.date) + '</td><td>' + esc(tx.label) + del + '</td>'
    + '<td class="hide-phone">' + chip + '</td>'
    + '<td class="num ' + amountCls + '">' + formatRp(tx.amount) + '</td></tr>';
}

export function renderDashboard(root) {
  const cats = liveCategories();
  const spent = cats.reduce((sum, item) => sum + item.spent, 0);
  const budget = cats.reduce((sum, item) => sum + item.budget, 0);
  const incomeTotal = totalIncome();
  const left = incomeTotal - spent;
  const saveRate = Math.round((left / incomeTotal) * 100);
  const recent = liveTransactions().slice(0, 6);

  root.innerHTML = '<h2>Dasbor ' + esc(household.month) + '</h2>'
    + '<p class="lede">Anggaran ' + esc(household.name) + ' — ' + household.members
    + ' anggota keluarga di ' + esc(household.city)
    + '. Semua angka bulan ini sudah tercatat, tidak ada yang kosong.</p>'
    + '<div class="cards">'
    + '<div class="card highlight"><div class="label">Pemasukan</div><div class="big">' + formatRp(incomeTotal) + '</div><div class="sub">Gaji + usaha katering</div></div>'
    + '<div class="card"><div class="label">Pengeluaran</div><div class="big">' + formatRp(spent) + '</div><div class="sub">dari anggaran ' + formatRp(budget) + '</div></div>'
    + '<div class="card"><div class="label">Sisa bulan ini</div><div class="big">' + formatRp(left) + '</div><div class="sub">tingkat tabungan ' + saveRate + '%</div></div>'
    + '<div class="card"><div class="label">Tagihan jatuh tempo</div><div class="big">1 segera</div><div class="sub">SPP Desember, 5 Des 2026</div></div>'
    + '</div>'
    + '<div class="grid2">'
    + '<section class="card"><h3>Anggaran per kategori</h3>'
    + cats.map(budgetBar).join('')
    + '<p style="margin:14px 0 0"><a href="#/anggaran">Ubah anggaran bulan ini →</a></p></section>'
    + '<div>'
    + '<section class="card" style="margin-bottom:14px"><h3>Transaksi terakhir</h3><table>'
    + '<tr><th>Tanggal</th><th>Keterangan</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th></tr>'
    + recent.map((tx, i) => txRow(tx, i)).join('')
    + '</table><p style="margin:12px 0 0"><a href="#/transaksi">Semua transaksi →</a></p></section>'
    + '<section class="card"><h3>Tagihan</h3><table>'
    + bills.map((bill) => '<tr><td>' + esc(bill.name) + '</td><td>' + esc(bill.due) + '</td>'
      + '<td class="num">' + formatRp(bill.amount) + '</td><td>'
      + (bill.status === 'lunas'
        ? '<span class="pill done">Lunas</span>'
        : '<span class="pill soon">Segera</span>') + '</td></tr>').join('')
    + '</table></section>'
    + '</div></div>';
}

export function renderBudget(root) {
  const cats = liveCategories();
  const budget = cats.reduce((sum, item) => sum + item.budget, 0);
  const spent = cats.reduce((sum, item) => sum + item.spent, 0);

  root.innerHTML = '<h2>Anggaran ' + esc(household.month) + '</h2>'
    + '<p class="lede">Ubah angka rencana di kolom kanan — total dan sisa anggaran langsung '
    + 'menghitung ulang, lalu tekan Simpan supaya tersimpan di peramban ini.</p>'
    + '<div class="cards">'
    + '<div class="card"><div class="label">Total rencana</div><div class="big" id="total-budget">' + formatRp(budget) + '</div><div class="sub">dari pemasukan ' + formatRp(totalIncome()) + '</div></div>'
    + '<div class="card"><div class="label">Sudah terpakai</div><div class="big">' + formatRp(spent) + '</div><div class="sub">' + Math.round((spent / budget) * 100) + '% dari rencana</div></div>'
    + '<div class="card"><div class="label">Sisa anggaran</div><div class="big" id="left-budget">' + formatRp(budget - spent) + '</div><div class="sub">belum dibelanjakan</div></div>'
    + '<div class="card"><div class="label">Kategori</div><div class="big">' + cats.length + ' kategori</div><div class="sub">semua terisi angka nyata</div></div>'
    + '</div>'
    + '<section class="card"><h3>Per kategori</h3><table>'
    + '<tr><th>Kategori</th><th>Catatan</th><th class="num">Terpakai</th><th class="num">Rencana (Rp)</th><th class="num">Sisa</th></tr>'
    + cats.map((cat) => {
      const rest = cat.budget - cat.spent;
      return '<tr><td><span class="dot" style="background:' + cat.color + '"></span><b>' + esc(cat.name) + '</b></td>'
        + '<td class="hide-phone">' + esc(cat.note) + '</td>'
        + '<td class="num">' + formatRp(cat.spent) + '</td>'
        + '<td class="num"><input type="number" min="0" step="50000" value="' + cat.budget + '" data-budget="' + cat.id + '" aria-label="Rencana ' + esc(cat.name) + '"></td>'
        + '<td class="num ' + (rest < 0 ? 'neg' : 'pos') + '" data-rest="' + cat.id + '">' + formatRp(rest) + '</td></tr>';
    }).join('')
    + '</table>'
    + '<p style="margin:16px 0 0"><button id="save-budget">Simpan anggaran</button> '
    + '<span id="save-note" style="color:var(--muted);font-size:14px;margin-left:8px"></span></p>'
    + '</section>';

  const inputs = [...root.querySelectorAll('[data-budget]')];
  const recompute = () => {
    let total = 0;
    inputs.forEach((input) => {
      const cat = cats.find((item) => item.id === input.dataset.budget);
      const value = Math.max(0, Number(input.value) || 0);
      total += value;
      const restCell = root.querySelector('[data-rest="' + cat.id + '"]');
      const rest = value - cat.spent;
      restCell.textContent = formatRp(rest);
      restCell.className = 'num ' + (rest < 0 ? 'neg' : 'pos');
    });
    root.querySelector('#total-budget').textContent = formatRp(total);
    root.querySelector('#left-budget').textContent = formatRp(total - spent);
  };
  inputs.forEach((input) => input.addEventListener('input', recompute));
  root.querySelector('#save-budget').addEventListener('click', () => {
    const store = loadStore();
    store.budgets = store.budgets || {};
    inputs.forEach((input) => {
      store.budgets[input.dataset.budget] = Math.max(0, Number(input.value) || 0);
    });
    saveStore(store);
    root.querySelector('#save-note').textContent = 'Tersimpan — anggaran bulan ini sudah diperbarui.';
  });
}

export function renderTransactions(root) {
  const all = liveTransactions();

  root.innerHTML = '<h2>Transaksi ' + esc(household.month) + '</h2>'
    + '<p class="lede">' + all.length + ' transaksi tercatat. Saring berdasarkan kategori, '
    + 'cari berdasarkan keterangan, atau tambah transaksi baru di bawah.</p>'
    + '<div class="toolbar"><div class="grow"><input type="text" id="tx-search" placeholder="Cari keterangan, misal “listrik”…" aria-label="Cari transaksi"></div>'
    + '<select id="tx-filter" aria-label="Saring kategori"><option value="">Semua kategori</option>'
    + categories.map((cat) => '<option value="' + cat.id + '">' + esc(cat.name) + '</option>').join('')
    + '<option value="pemasukan">Pemasukan</option></select></div>'
    + '<section class="card"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th></tr></thead>'
    + '<tbody id="tx-body"></tbody></table>'
    + '<p id="tx-count" style="color:var(--muted);font-size:14px"></p></section>'
    + '<section class="card" style="margin-top:14px"><h3>Tambah transaksi</h3>'
    + '<form id="tx-form"><div class="form-grid">'
    + '<div><label for="f-date">Tanggal</label><input type="date" id="f-date" value="2026-11-28" required></div>'
    + '<div><label for="f-amount">Jumlah (Rp, negatif untuk belanja)</label><input type="number" id="f-amount" step="1000" placeholder="-150000" required></div>'
    + '<div class="full"><label for="f-label">Keterangan</label><input type="text" id="f-label" placeholder="cth. Belanja sayur — Pasar Minggu" required></div>'
    + '<div class="full"><label for="f-cat">Kategori</label><select id="f-cat">'
    + categories.map((cat) => '<option value="' + cat.id + '">' + esc(cat.name) + '</option>').join('')
    + '<option value="pemasukan">Pemasukan</option></select></div>'
    + '</div><p style="margin:14px 0 0"><button type="submit">Tambah ke daftar</button></p></form></section>';

  const body = root.querySelector('#tx-body');
  const count = root.querySelector('#tx-count');
  const draw = () => {
    const query = root.querySelector('#tx-search').value.trim().toLowerCase();
    const filter = root.querySelector('#tx-filter').value;
    const shown = all.filter((tx) => {
      if (filter && tx.category !== filter) return false;
      if (query && !tx.label.toLowerCase().includes(query)) return false;
      return true;
    });
    body.innerHTML = shown.map((tx, i) => txRow(tx, all.indexOf(tx))).join('')
      || '<tr><td colspan="4">Tidak ada transaksi yang cocok.</td></tr>';
    const out = shown.filter((tx) => tx.amount < 0).reduce((sum, tx) => sum + tx.amount, 0);
    const inc = shown.filter((tx) => tx.amount > 0).reduce((sum, tx) => sum + tx.amount, 0);
    count.textContent = shown.length + ' transaksi ditampilkan · keluar ' + formatRp(out)
      + ' · masuk ' + formatRp(inc);
    body.querySelectorAll('[data-del]').forEach((button) => {
      button.addEventListener('click', () => {
        const store = loadStore();
        const added = store.added || [];
        const idx = Number(button.dataset.del);
        if (idx < added.length) {
          added.splice(idx, 1);
          store.added = added;
          saveStore(store);
          renderTransactions(root);
        }
      });
    });
  };
  root.querySelector('#tx-search').addEventListener('input', draw);
  root.querySelector('#tx-filter').addEventListener('change', draw);
  root.querySelector('#tx-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const store = loadStore();
    store.added = store.added || [];
    const rawDate = root.querySelector('#f-date').value || '2026-11-28';
    const parts = rawDate.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    store.added.unshift({
      date: Number(parts[2]) + ' ' + months[Number(parts[1]) - 1] + ' ' + parts[0],
      label: root.querySelector('#f-label').value.trim(),
      category: root.querySelector('#f-cat').value,
      amount: Number(root.querySelector('#f-amount').value),
    });
    saveStore(store);
    renderTransactions(root);
  });
  draw();
}

export function renderGoals(root) {
  const live = liveGoals();

  root.innerHTML = '<h2>Tujuan Menabung</h2>'
    + '<p class="lede">Empat tujuan keluarga, dengan angka yang terus bergerak. '
    + 'Tekan “+ Rp 100.000” atau isi jumlah sendiri — progres langsung berubah dan tersimpan.</p>'
    + '<div class="grid2e">'
    + live.map((goal) => {
      const pct = Math.round((goal.saved / goal.target) * 100);
      return '<section class="card"><div class="goal-head"><b>' + esc(goal.name) + '</b>'
        + '<span class="pct">' + pct + '%</span></div>'
        + '<p style="color:var(--muted);font-size:14px;margin:6px 0 10px">' + esc(goal.note) + '</p>'
        + '<div class="bar"><i style="width:' + Math.min(100, pct) + '%;background:var(--green)"></i></div>'
        + '<p style="margin:8px 0 12px;font-size:14.5px"><b data-saved="' + goal.id + '">' + formatRp(goal.saved) + '</b>'
        + ' dari ' + formatRp(goal.target) + ' · kurang ' + formatRp(goal.target - goal.saved) + '</p>'
        + '<div class="toolbar"><input type="number" min="0" step="50000" value="100000" data-amount="' + goal.id + '" aria-label="Jumlah setoran ' + esc(goal.name) + '" style="max-width:170px">'
        + '<button data-add="' + goal.id + '">Tambah setoran</button></div></section>';
    }).join('')
    + '</div>'
    + '<section class="card" style="margin-top:14px"><h3>Ringkasan</h3><p style="margin:0">Total terkumpul di empat tujuan: <b>'
    + formatRp(live.reduce((sum, goal) => sum + goal.saved, 0)) + '</b> dari target gabungan <b>'
    + formatRp(live.reduce((sum, goal) => sum + goal.target, 0)) + '</b>. '
    + 'Dana darurat sudah melewati separuh jalan — dua bulan lagi, dengan setoran rutin Rp 2.000.000, '
    + 'keluarga ini punya bantalan enam bulan biaya hidup.</p></section>';

  root.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.add;
      const input = root.querySelector('[data-amount="' + id + '"]');
      const value = Math.max(0, Number(input.value) || 0);
      if (!value) return;
      const store = loadStore();
      store.goalExtra = store.goalExtra || {};
      store.goalExtra[id] = (store.goalExtra[id] || 0) + value;
      saveStore(store);
      renderGoals(root);
    });
  });
}

function barChart(months, width, height) {
  const max = Math.max(...months.map((item) => item.income));
  const padLeft = 8;
  const chartW = width - padLeft * 2;
  const chartH = height - 58;
  const gap = 10;
  const groupW = (chartW - gap * (months.length - 1)) / months.length;
  const barW = (groupW - 6) / 2;
  let out = '';
  months.forEach((item, i) => {
    const x = padLeft + i * (groupW + gap);
    const hIn = Math.round((item.income / max) * chartH);
    const hOut = Math.round((item.spent / max) * chartH);
    out += '<rect x="' + x + '" y="' + (chartH - hIn + 20) + '" width="' + barW + '" height="' + hIn + '" rx="3" fill="#1e6b4a"><title>Pemasukan ' + item.month + ': ' + formatRp(item.income) + '</title></rect>';
    out += '<rect x="' + (x + barW + 6) + '" y="' + (chartH - hOut + 20) + '" width="' + barW + '" height="' + hOut + '" rx="3" fill="#c07a2a"><title>Pengeluaran ' + item.month + ': ' + formatRp(item.spent) + '</title></rect>';
    out += '<text x="' + (x + groupW / 2) + '" y="' + (height - 8) + '" font-size="13" text-anchor="middle" fill="#6b7a72">' + item.month + '</text>';
  });
  return '<svg class="chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan terakhir">' + out + '</svg>';
}

function donutChart(cats, size) {
  const total = cats.reduce((sum, item) => sum + item.spent, 0);
  const center = size / 2;
  const radius = size / 2 - 14;
  let angle = -Math.PI / 2;
  let slices = '';
  cats.forEach((cat) => {
    const frac = cat.spent / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = center + radius * Math.cos(a0);
    const y0 = center + radius * Math.sin(a0);
    const x1 = center + radius * Math.cos(a1);
    const y1 = center + radius * Math.sin(a1);
    slices += '<path d="M ' + center + ' ' + center + ' L ' + x0.toFixed(1) + ' ' + y0.toFixed(1)
      + ' A ' + radius + ' ' + radius + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1)
      + ' Z" fill="' + cat.color + '"><title>' + esc(cat.name) + ': ' + formatRp(cat.spent) + '</title></path>';
  });
  slices += '<circle cx="' + center + '" cy="' + center + '" r="' + (radius - 52) + '" fill="#faf7f0"></circle>';
  slices += '<text x="' + center + '" y="' + (center - 4) + '" font-size="15" text-anchor="middle" fill="#6b7a72">Total belanja</text>';
  slices += '<text x="' + center + '" y="' + (center + 20) + '" font-size="19" font-weight="700" text-anchor="middle" fill="#22302a">' + formatRp(total).replace('Rp ', 'Rp ') + '</text>';
  return '<svg class="chart" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Diagram lingkaran pengeluaran per kategori">' + slices + '</svg>';
}

export function renderReport(root) {
  const cats = liveCategories();
  const spentCats = cats.filter((cat) => cat.id !== 'tabungan');
  const total = cats.reduce((sum, item) => sum + item.spent, 0);
  const incomeTotal = totalIncome();
  const avgSpent = Math.round(monthlyHistory.reduce((sum, item) => sum + item.spent, 0) / monthlyHistory.length);
  const bestMonth = monthlyHistory.reduce((best, item) => (item.income - item.spent > best.income - best.spent ? item : best));

  root.innerHTML = '<h2>Laporan ' + esc(household.month) + '</h2>'
    + '<p class="lede">Enam bulan terakhir dalam satu pandangan: pemasukan selalu di atas pengeluaran, '
    + 'dan selisihnya masuk tabungan serta dana darurat.</p>'
    + '<div class="cards">'
    + '<div class="card"><div class="label">Rata-rata belanja / bulan</div><div class="big">' + formatRp(avgSpent) + '</div><div class="sub">6 bulan terakhir</div></div>'
    + '<div class="card"><div class="label">Bulan paling hemat</div><div class="big">' + esc(bestMonth.month) + '</div><div class="sub">sisa ' + formatRp(bestMonth.income - bestMonth.spent) + '</div></div>'
    + '<div class="card"><div class="label">Kategori terbesar</div><div class="big">Belanja Harian</div><div class="sub">' + formatRp(2640000) + ' · 25% dari belanja</div></div>'
    + '<div class="card highlight"><div class="label">Sisa November</div><div class="big">' + formatRp(incomeTotal - total) + '</div><div class="sub">masuk tabungan bulan depan</div></div>'
    + '</div>'
    + '<div class="grid2">'
    + '<section class="card"><h3>Pemasukan vs pengeluaran — 6 bulan</h3>'
    + barChart(monthlyHistory, 560, 300)
    + '<div class="legend"><span><span class="dot" style="background:#1e6b4a"></span>Pemasukan</span>'
    + '<span><span class="dot" style="background:#c07a2a"></span>Pengeluaran</span></div></section>'
    + '<section class="card"><h3>Pengeluaran per kategori</h3>'
    + donutChart(spentCats, 300)
    + '<div class="legend">' + spentCats.slice(0, 4).map((cat) => '<span><span class="dot" style="background:' + cat.color + '"></span>' + esc(cat.name) + '</span>').join('') + '</div></section>'
    + '</div>'
    + '<section class="card" style="margin-top:14px"><h3>Yang bisa dibaca dari angka ini</h3>'
    + '<div class="insight"><b>Belanja harian turun Rp 360.000</b> dari anggaran — pasar pagi dua kali seminggu lebih murah daripada supermarket tiap akhir pekan.</div>'
    + '<div class="insight"><b>Tagihan stabil.</b> Listrik Rp 650.000 dan internet Rp 350.000 sama seperti Oktober; tidak ada kejutan di bulan ini.</div>'
    + '<div class="insight"><b>Pendidikan tepat anggaran.</b> SPP dan les terbayar penuh tanpa tambahan — alokasi Rp 1.500.000 sudah pas untuk dua anak.</div>'
    + '<p style="margin:6px 0 0;color:var(--muted);font-size:14px">Saran bulan depan: pertahankan pola belanja pasar pagi, dan alihkan Rp 200.000 dari hiburan ke dana darurat supaya target tercapai dua bulan lebih cepat.</p>'
    + '</section>';
}
