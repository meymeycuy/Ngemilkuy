let keranjang = [];
let kategoriAktif = "Semua";
let kataKunciCari = "";

const wadahProduk = document.getElementById("daftar-produk");
const inputCari = document.getElementById("input-cari");
const tombolKategori = document.querySelectorAll(".btn-kategori");
const listKeranjang = document.getElementById("list-keranjang");
const totalHargaEl = document.getElementById("total-harga");
const jumlahItemEl = document.getElementById("jumlah-item");
const panelKeranjang = document.getElementById("panel-keranjang");
const btnKeranjang = document.getElementById("btn-keranjang");
const formPesan = document.getElementById("form-pesan");
const inputCatatan = document.getElementById("catatan-pesanan");
const tombolChipCatatan = document.querySelectorAll(".btn-chip-catatan");

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function renderProduk() {
  wadahProduk.innerHTML = "";

  const produkTersaring = daftarProduk.filter(produk => {
    const cocokKategori = kategoriAktif === "Semua" || produk.kategori === kategoriAktif;
    const cocokCari =
      produk.nama.toLowerCase().includes(kataKunciCari.trim().toLowerCase()) ||
      produk.deskripsi.toLowerCase().includes(kataKunciCari.trim().toLowerCase());
    return cocokKategori && cocokCari;
  });

  if (produkTersaring.length === 0) {
    wadahProduk.innerHTML = `<p class="pesan-kosong">Menu tidak ditemukan. Coba kata kunci lain.</p>`;
    return;
  }

  produkTersaring.forEach(produk => {
    const kartu = document.createElement("div");
    kartu.className = "kartu-produk";
    kartu.innerHTML = `
      <div>
        <img src="${produk.gambar}" alt="${produk.nama}">
        <span class="label-kategori">${produk.kategori}</span>
        <h3>${produk.nama}</h3>
        <p class="deskripsi-produk">${produk.deskripsi}</p>
        <p class="harga">${formatRupiah(produk.harga)}</p>
      </div>
      <button onclick="tambahKeKeranjang(${produk.id})">+ Tambah</button>
    `;
    wadahProduk.appendChild(kartu);
  });
}

inputCari.addEventListener("input", (e) => {
  kataKunciCari = e.target.value;
  renderProduk();
});

tombolKategori.forEach(btn => {
  btn.addEventListener("click", () => {
    tombolKategori.forEach(item => item.classList.remove("aktif"));
    btn.classList.add("aktif");
    kategoriAktif = btn.dataset.kategori;
    renderProduk();
  });
});

// Tambah teks catatan cepat ke textarea catatan pesanan
tombolChipCatatan.forEach(chip => {
  chip.addEventListener("click", () => {
    const teksChip = chip.dataset.catatan;
    const nilaiSaatIni = inputCatatan.value.trim();

    if (!nilaiSaatIni) {
      inputCatatan.value = teksChip;
    } else if (!nilaiSaatIni.toLowerCase().includes(teksChip.toLowerCase())) {
      inputCatatan.value = `${nilaiSaatIni}, ${teksChip}`;
    }
    inputCatatan.focus();
  });
});

function tambahKeKeranjang(idProduk) {
  const produkDipilih = daftarProduk.find(p => p.id === idProduk);
  const itemAda = keranjang.find(item => item.id === idProduk);

  if (itemAda) {
    itemAda.qty += 1;
  } else {
    keranjang.push({ ...produkDipilih, qty: 1 });
  }
  updateKeranjang();
}

function hapusDariKeranjang(idProduk) {
  keranjang = keranjang.filter(item => item.id !== idProduk);
  updateKeranjang();
}

function updateKeranjang() {
  listKeranjang.innerHTML = "";
  let total = 0;
  let totalItem = 0;

  keranjang.forEach(item => {
    const subtotal = item.harga * item.qty;
    total += subtotal;
    totalItem += item.qty;

    const li = document.createElement("li");
    li.innerHTML = `
      <div class="item-kiri">
        <img src="${item.gambar}" alt="${item.nama}" class="thumb-keranjang">
        <span>${item.nama} (x${item.qty})</span>
      </div>
      <div>
        <span>${formatRupiah(subtotal)}</span>
        <button class="btn-hapus" onclick="hapusDariKeranjang(${item.id})">x</button>
      </div>
    `;
    listKeranjang.appendChild(li);
  });

  totalHargaEl.textContent = formatRupiah(total);
  jumlahItemEl.textContent = totalItem;
}

btnKeranjang.addEventListener("click", () => {
  panelKeranjang.classList.toggle("tersembunyi");
});
const selectMetode = document.getElementById("metode-pesanan");
const inputAlamat = document.getElementById("alamat");

selectMetode.addEventListener("change", () => {
  const ambilSendiri = selectMetode.value === "Ambil Sendiri";
  inputAlamat.classList.toggle("tersembunyi-alamat", ambilSendiri);
  inputAlamat.required = !ambilSendiri;
  if (ambilSendiri) {
    inputAlamat.value = "";
  }
});
formPesan.addEventListener("submit", (e) => {
  e.preventDefault();

  if (keranjang.length === 0) {
    alert("Keranjang masih kosong! Pilih menu Ngemilkuy dulu ya.");
    return;
  }

 const nama = document.getElementById("nama-pemesan").value.trim();
const wa = document.getElementById("no-wa").value.trim();
const metode = selectMetode.value;
const alamat = metode === "Ambil Sendiri"
  ? "Ambil sendiri di lokasi Ngemilkuy"
  : inputAlamat.value.trim();
const catatan = inputCatatan.value.trim() || "-";

  // Ganti dengan nomor WhatsApp Ngemilkuy (awali dengan 62)
  const nomorAdmin = "6285813797516";

  let pesan = `Halo *Ngemilkuy* 🥟, saya mau pesan:\n\n`;
let totalBayar = 0;

keranjang.forEach((item) => {
  const subtotal = item.harga * item.qty;
  totalBayar += subtotal;
  pesan += `• ${item.nama} (${item.qty}x) - ${formatRupiah(subtotal)}\n`;
});

pesan += `\n*Total: ${formatRupiah(totalBayar)}* 💰\n`;
pesan += `📝 Catatan Khusus: ${catatan}\n\n`;
pesan += `👤 Data Pemesan:\nNama: ${nama}\nNo. WA: ${wa}\n📦 Metode: ${metode}\n📍 Lokasi/Alamat: ${alamat}`;
  const urlWA = `https://wa.me/${62085813797516}?text=${encodeURIComponent(pesan)}`;
  window.open(urlWA, "_blank");
});

renderProduk();