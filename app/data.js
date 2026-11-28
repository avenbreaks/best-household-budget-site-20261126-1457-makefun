// Data DompetKeluarga: anggaran rumah tangga Keluarga Rahmawati, Jakarta,
// bulan November 2026. Semua angka nyata dipakai situs ini; tidak ada placeholder.

export const household = {
  name: 'Keluarga Rahmawati',
  city: 'Jakarta',
  members: 4,
  month: 'November 2026',
  monthShort: 'Nov 2026',
};

export const income = [
  { label: 'Gaji pokok — Ayah', date: '1 Nov 2026', amount: 9800000 },
  { label: 'Usaha katering — Ibu', date: '15 Nov 2026', amount: 2700000 },
];

export const categories = [
  {
    id: 'belanja', name: 'Belanja Harian', color: '#2e7d5b',
    budget: 3000000, spent: 2640000,
    note: 'Pasar, warung, dan supermarket mingguan',
  },
  {
    id: 'transport', name: 'Transport & Bensin', color: '#3a6ea5',
    budget: 1200000, spent: 1085000,
    note: 'Bensin motor, tol, dan ojek sesekali',
  },
  {
    id: 'tagihan', name: 'Tagihan & Utilitas', color: '#7a5c2e',
    budget: 1850000, spent: 1812500,
    note: 'Listrik, air, internet, dan iuran RT',
  },
  {
    id: 'pendidikan', name: 'Pendidikan Anak', color: '#6b4fa1',
    budget: 1500000, spent: 1500000,
    note: 'SPP dua anak dan les matematika',
  },
  {
    id: 'kesehatan', name: 'Kesehatan', color: '#b0483e',
    budget: 600000, spent: 425000,
    note: 'Obat, vitamin, dan cek gigi Alaric',
  },
  {
    id: 'hiburan', name: 'Hiburan & Makan di Luar', color: '#c07a2a',
    budget: 800000, spent: 765000,
    note: 'Makan keluarga akhir pekan dan langganan film',
  },
  {
    id: 'tabungan', name: 'Tabungan & Dana Darurat', color: '#2e7d5b',
    budget: 2000000, spent: 2000000,
    note: 'Disetor tiap tanggal 2, tanpa kecuali',
  },
  {
    id: 'lain', name: 'Lain-lain', color: '#5d6d7e',
    budget: 550000, spent: 412000,
    note: 'Perbaikan kecil dan keperluan tak terduga',
  },
];

export const transactions = [
  { date: '27 Nov 2026', label: 'Belanja mingguan — Pasar Minggu', category: 'belanja', amount: -312000 },
  { date: '26 Nov 2026', label: 'Bensin motor — Pertalite 12 L', category: 'transport', amount: -120000 },
  { date: '25 Nov 2026', label: 'Internet rumah — IndiHome', category: 'tagihan', amount: -350000 },
  { date: '24 Nov 2026', label: 'Makan malam keluarga — Warung Sate', category: 'hiburan', amount: -186000 },
  { date: '23 Nov 2026', label: 'Les matematika Alaric', category: 'pendidikan', amount: -200000 },
  { date: '22 Nov 2026', label: 'Vitamin dan obat flu', category: 'kesehatan', amount: -145000 },
  { date: '21 Nov 2026', label: 'Belanja bulanan — supermarket', category: 'belanja', amount: -684000 },
  { date: '20 Nov 2026', label: 'Listrik PLN — token 500 kWh', category: 'tagihan', amount: -650000 },
  { date: '18 Nov 2026', label: 'Ojek online — antar jemput sekolah', category: 'transport', amount: -88000 },
  { date: '17 Nov 2026', label: 'Servis kipas angin', category: 'lain', amount: -150000 },
  { date: '15 Nov 2026', label: 'Usaha katering — Ibu', category: 'pemasukan', amount: 2700000 },
  { date: '14 Nov 2026', label: 'Nonton film keluarga', category: 'hiburan', amount: -142000 },
  { date: '10 Nov 2026', label: 'SPP November — dua anak', category: 'pendidikan', amount: -1100000 },
  { date: '5 Nov 2026', label: 'Air PDAM', category: 'tagihan', amount: -180000 },
  { date: '2 Nov 2026', label: 'Setoran tabungan & dana darurat', category: 'tabungan', amount: -2000000 },
  { date: '1 Nov 2026', label: 'Gaji pokok — Ayah', category: 'pemasukan', amount: 9800000 },
];

export const goals = [
  { id: 'darurat', name: 'Dana Darurat', target: 30000000, saved: 18750000, note: 'Enam bulan biaya hidup, aman dari PHK' },
  { id: 'rumah', name: 'DP Rumah', target: 150000000, saved: 42000000, note: 'Rumah pertama di pinggir Jakarta' },
  { id: 'sekolah', name: 'Pendidikan Anak', target: 25000000, saved: 9500000, note: 'Biaya masuk SMP Alaric tahun depan' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 8000000, saved: 5200000, note: 'Yogyakarta, empat hari tiga malam' },
];

export const monthlyHistory = [
  { month: 'Jun 2026', income: 12100000, spent: 10320000 },
  { month: 'Jul 2026', income: 12300000, spent: 10950000 },
  { month: 'Agu 2026', income: 11800000, spent: 10180000 },
  { month: 'Sep 2026', income: 12500000, spent: 10440000 },
  { month: 'Okt 2026', income: 12400000, spent: 10710000 },
  { month: 'Nov 2026', income: 12500000, spent: 10639500 },
];

export const bills = [
  { name: 'SPP Desember — dua anak', due: '5 Des 2026', amount: 1100000, status: 'segera' },
  { name: 'Listrik PLN', due: '20 Nov 2026', amount: 650000, status: 'lunas' },
  { name: 'Internet rumah', due: '25 Nov 2026', amount: 350000, status: 'lunas' },
  { name: 'Iuran RT & keamanan', due: '28 Nov 2026', amount: 120000, status: 'lunas' },
];

export function totalIncome() {
  return income.reduce((sum, item) => sum + item.amount, 0);
}

export function totalSpent() {
  return categories.reduce((sum, item) => sum + item.spent, 0);
}

export function totalBudget() {
  return categories.reduce((sum, item) => sum + item.budget, 0);
}

export function formatRp(amount) {
  const sign = amount < 0 ? '−' : '';
  return sign + 'Rp ' + Math.abs(amount).toLocaleString('id-ID');
}

export function categoryById(id) {
  return categories.find((item) => item.id === id);
}
