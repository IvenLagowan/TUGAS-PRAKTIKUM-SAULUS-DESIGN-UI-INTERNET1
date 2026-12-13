// ===== Penyimpanan data (localStorage) =====
const MENU_AWAL = [
  { id: 1, nama: 'Kopi Susu Hulkam', kategori: 'Minuman', harga: 18000, stok: 40 },
  { id: 2, nama: 'Americano', kategori: 'Minuman', harga: 15000, stok: 35 },
  { id: 3, nama: 'Matcha Latte', kategori: 'Minuman', harga: 22000, stok: 20 },
  { id: 4, nama: 'Roti Bakar Cokelat', kategori: 'Camilan', harga: 16000, stok: 15 },
  { id: 5, nama: 'Nasi Goreng Caffe', kategori: 'Makanan', harga: 25000, stok: 12 }
];

function baca(kunci, cadangan) {
  try { return JSON.parse(localStorage.getItem(kunci)) ?? cadangan; }
  catch { return cadangan; }
}

let menu = baca('ch_menu', MENU_AWAL);
let pesanan = baca('ch_pesanan', []);

function simpan() {
  try {
    localStorage.setItem('ch_menu', JSON.stringify(menu));
    localStorage.setItem('ch_pesanan', JSON.stringify(pesanan));
  } catch { notif('Data tidak dapat disimpan di browser ini'); }
}

// ===== Bantuan =====
const $ = (s) => document.querySelector(s);
const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
const aman = (t) => String(t).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cocok = (m, q) => (m.nama + ' ' + m.kategori).toLowerCase().includes(q.toLowerCase());
const kosong = (kolom, teks) => `<tr><td class="td text-center text-stone-500" colspan="${kolom}">${teks}</td></tr>`;

function notif(teks) {
  const t = $('#toast');
  t.textContent = teks;
  t.classList.add('tampil');
  setTimeout(() => t.classList.remove('tampil'), 2500);
}

// ===== Halaman Beranda =====
function tampilPublik() {
  const q = $('#cariMenu').value;
  $('#tabelPublik').innerHTML = menu.filter((m) => cocok(m, q)).map((m) => `
    <tr>
      <td class="td font-medium">${aman(m.nama)}</td>
      <td class="td">${aman(m.kategori)}</td>
      <td class="td">${rupiah(m.harga)}</td>
      <td class="td ${m.stok > 0 ? 'text-green-700' : 'text-red-600'}">${m.stok > 0 ? 'Tersedia' : 'Habis'}</td>
    </tr>`).join('') || kosong(4, 'Menu tidak ditemukan');
}

function isiPilihan() {
  $('#pilihMenu').innerHTML = '<option value="">-- Pilih menu --</option>' +
    menu.filter((m) => m.stok > 0)
      .map((m) => `<option value="${m.id}">${aman(m.nama)} - ${rupiah(m.harga)}</option>`).join('');
}

function mulaiBeranda() {
  tampilPublik();
  isiPilihan();
  $('#cariMenu').addEventListener('input', tampilPublik);
  $('#formPesan').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target.elements;
    menu = baca('ch_menu', menu);
    pesanan = baca('ch_pesanan', pesanan);
    const item = menu.find((m) => m.id === Number(f.menuId.value));
    const jumlah = Number(f.jumlah.value);
    if (!item) return notif('Menu tidak tersedia');
    if (jumlah > item.stok) return notif(`Stok hanya tersisa ${item.stok}`);

    item.stok -= jumlah;
    pesanan.push({ id: Date.now(), nama: f.nama.value.trim(), meja: Number(f.meja.value),
      menuId: item.id, menu: item.nama, jumlah, total: item.harga * jumlah, status: 'Diproses' });
    simpan();
    e.target.reset();
    tampilPublik();
    isiPilihan();
    notif('Pesanan terkirim!');
  });
}

// ===== Halaman Admin =====
function tampilAdmin() {
  const q = $('#cariAdmin').value;
  $('#totalMenu').textContent = menu.length;
  $('#totalPesanan').textContent = pesanan.length;
  $('#pendapatan').textContent = rupiah(
    pesanan.filter((p) => p.status === 'Selesai').reduce((s, p) => s + p.total, 0));

  $('#tabelAdmin').innerHTML = menu.filter((m) => cocok(m, q)).map((m) => `
    <tr>
      <td class="td font-medium">${aman(m.nama)}</td>
      <td class="td">${aman(m.kategori)}</td>
      <td class="td">${rupiah(m.harga)}</td>
      <td class="td">${m.stok}</td>
      <td class="td whitespace-nowrap">
        <button class="text-blue-600 mr-3" data-aksi="edit" data-id="${m.id}">Edit</button>
        <button class="text-red-600" data-aksi="hapus" data-id="${m.id}">Hapus</button>
      </td>
    </tr>`).join('') || kosong(5, 'Data tidak ditemukan');

  $('#tabelPesanan').innerHTML = pesanan.map((p) => `
    <tr>
      <td class="td">${aman(p.nama)}</td>
      <td class="td">${p.meja}</td>
      <td class="td">${aman(p.menu)}</td>
      <td class="td">${p.jumlah}</td>
      <td class="td">${rupiah(p.total)}</td>
      <td class="td">${p.status}</td>
      <td class="td whitespace-nowrap">
        ${p.status === 'Diproses' ? `<button class="text-green-700 mr-3" data-aksi="selesai" data-id="${p.id}">Selesai</button>` : ''}
        <button class="text-red-600" data-aksi="hapusPesanan" data-id="${p.id}">Hapus</button>
      </td>
    </tr>`).join('') || kosong(7, 'Belum ada pesanan');
}

function bukaView(nama) {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('hidden', v.id !== 'view-' + nama));
  document.querySelectorAll('.menu-btn').forEach((b) => b.classList.toggle('aktif', b.dataset.view === nama));
}

function resetForm() {
  $('#formMenu').reset();
  $('#formMenu').elements.namedItem('id').value = '';
  $('#judulForm').textContent = 'Tambah Menu';
}

function mulaiAdmin() {
  const form = $('#formMenu');
  tampilAdmin();
  bukaView('dashboard');
  $('#cariAdmin').addEventListener('input', tampilAdmin);

  document.querySelectorAll('.menu-btn').forEach((b) => b.addEventListener('click', () => {
    resetForm();
    bukaView(b.dataset.view);
  }));

  $('#batal').addEventListener('click', () => { resetForm(); bukaView('dashboard'); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const id = Number(f.namedItem('id').value);
    const data = { id: id || Date.now(), nama: f.namedItem('nama').value.trim(),
      kategori: f.namedItem('kategori').value, harga: Number(f.namedItem('harga').value),
      stok: Number(f.namedItem('stok').value) };
    if (!data.nama) return notif('Nama menu wajib diisi');
    menu = id ? menu.map((m) => (m.id === id ? data : m)) : [...menu, data];
    simpan();
    resetForm();
    tampilAdmin();
    bukaView('dashboard');
    notif('Menu disimpan');
  });

  document.addEventListener('click', (e) => {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol) return;
    const id = Number(tombol.dataset.id);
    const aksi = tombol.dataset.aksi;

    if (aksi === 'edit') {
      const m = menu.find((x) => x.id === id);
      for (const k of ['id', 'nama', 'kategori', 'harga', 'stok']) form.elements.namedItem(k).value = m[k];
      $('#judulForm').textContent = 'Edit Menu';
      return bukaView('tambah');
    }
    if (aksi === 'hapus' && confirm('Hapus menu ini?')) menu = menu.filter((m) => m.id !== id);
    if (aksi === 'selesai') pesanan.find((p) => p.id === id).status = 'Selesai';
    if (aksi === 'hapusPesanan' && confirm('Hapus pesanan ini?')) pesanan = pesanan.filter((p) => p.id !== id);
    simpan();
    tampilAdmin();
  });
}

// ===== Mulai =====
const halaman = document.body.dataset.page;
if (halaman === 'admin') mulaiAdmin(); else mulaiBeranda();

// Perbarui otomatis jika data berubah di tab lain
window.addEventListener('storage', () => {
  menu = baca('ch_menu', MENU_AWAL);
  pesanan = baca('ch_pesanan', []);
  if (halaman === 'admin') tampilAdmin(); else { tampilPublik(); isiPilihan(); }
});
