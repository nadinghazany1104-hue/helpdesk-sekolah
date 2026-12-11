
// DATA SISTEM HELPDESK SEKOLAH

const KEY = "helpdesk_sekolah_data";

let tickets = JSON.parse(localStorage.getItem(KEY) || "[]");

let teknisi = [
    "Andi - Teknisi Komputer",
    "Budi - Teknisi Jaringan",
    "Siti - Teknisi Umum"
];

let role = "pelapor";

const ambil = id => document.getElementById(id);


// SIMPAN DATA

function simpanData() {
    localStorage.setItem(KEY, JSON.stringify(tickets));
    tampilkanData();
}


// MEMBUAT NOMOR TIKET

function nomorTiket() {
    return "HD-" + Date.now().toString().slice(-7);
}


// MENCEGAH INPUT HTML BERBAHAYA

function aman(teks) {
    return String(teks).replace(/[&<>"']/g, huruf => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[huruf]));
}


// PILIH ROLE PENGGUNA

ambil("roleSelect").addEventListener("change", function() {
    role = this.value;
    tampilkanData();
});


// KIRIM PENGADUAN

ambil("ticketForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const file = ambil("foto").files[0];
    let foto = "";

    if (file) {
        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar!");
            return;
        }

        if (file.size > 1024 * 1024) {
            alert("Ukuran foto maksimal 1 MB!");
            return;
        }

        foto = await new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(file);
        });
    }

    const data = {
        id: nomorTiket(),
        nama: ambil("nama").value.trim(),
        kelas: ambil("kelas").value.trim(),
        fasilitas: ambil("fasilitas").value,
        lokasi: ambil("lokasi").value.trim(),
        deskripsi: ambil("deskripsi").value.trim(),
        foto: foto,
        teknisi: "",
        status: "Baru",
        tanggal: new Date().toISOString(),
        riwayat: ["Pengaduan dibuat"]
    };

    tickets.unshift(data);

    simpanData();

    this.reset();

    alert("Pengaduan berhasil dikirim!");
});


// PENUNJUKAN TEKNISI

function pilihTeknisi(id, namaTeknisi) {

    const tiket = tickets.find(t => t.id === id);

    if (!tiket || !namaTeknisi) return;

    tiket.teknisi = namaTeknisi;

    tiket.riwayat.push(
        "Ditugaskan kepada " + namaTeknisi
    );

    simpanData();

    alert("Teknisi berhasil ditugaskan!");
}


// UPDATE STATUS PEKERJAAN

function ubahStatus(id, statusBaru) {

    const tiket = tickets.find(t => t.id === id);

    if (!tiket || !statusBaru) return;

    tiket.status = statusBaru;

    tiket.riwayat.push(
        "Status diubah menjadi " + statusBaru
    );

    simpanData();

    alert("Status berhasil diperbarui!");
}


// MEMBUAT TAMPILAN KARTU TIKET

function buatKartu(t, jenis = "") {

    const kartu = document.createElement("div");

    kartu.className = "ticket";

    kartu.innerHTML = `
        <h3>${aman(t.id)} - ${aman(t.fasilitas)}</h3>

        <span class="status ${t.status}">
            ${aman(t.status)}
        </span>

        <p><b>Nama:</b> ${aman(t.nama)}</p>

        <p><b>Kelas:</b> ${aman(t.kelas)}</p>

        <p><b>Lokasi:</b> ${aman(t.lokasi)}</p>

        <p><b>Keluhan:</b> ${aman(t.deskripsi)}</p>

        <p><b>Teknisi:</b>
            ${aman(t.teknisi || "Belum ditugaskan")}
        </p>

        <p><b>Tanggal:</b>
            ${new Date(t.tanggal).toLocaleString("id-ID")}
        </p>

        ${t.foto ? `<img src="${t.foto}" alt="Foto bukti kerusakan">` : ""}

        <p><b>Riwayat:</b>
            ${t.riwayat.map(aman).join(" → ")}
        </p>
    `;


    // MENU KEPALA SARPRAS

    if (jenis === "kepala") {

        const pilih = document.createElement("select");

        pilih.innerHTML =
            '<option value="">Pilih Teknisi</option>' +
            teknisi.map(n =>
                `<option value="${aman(n)}">${aman(n)}</option>`
            ).join("");

        pilih.value = t.teknisi;

        pilih.addEventListener("change", function() {
            pilihTeknisi(t.id, this.value);
        });

        kartu.appendChild(pilih);
    }


    // MENU TEKNISI

    if (jenis === "teknisi") {

        const pilih = document.createElement("select");

        pilih.innerHTML = `
            <option value="">Ubah Status</option>
            <option value="Diproses">Diproses</option>
            <option value="Selesai">Selesai</option>
        `;

        pilih.addEventListener("change", function() {

            if (this.value) {
                ubahStatus(t.id, this.value);
            }

        });

        kartu.appendChild(pilih);
    }

    return kartu;
}


// MENAMPILKAN DAFTAR TIKET

function tampilkanDaftar(id, data, jenis = "") {

    const tempat = ambil(id);

    tempat.innerHTML = "";

    if (data.length === 0) {
        tempat.innerHTML =
            "<p>Belum ada laporan pengaduan.</p>";
        return;
    }

    data.forEach(t => {
        tempat.appendChild(buatKartu(t, jenis));
    });
}


// FUNGSI UTAMA MENAMPILKAN DATA

function tampilkanData() {

    // HITUNG JUMLAH TIKET

    let total = tickets.length;

    let baru = tickets.filter(
        t => t.status === "Baru"
    ).length;

    let proses = tickets.filter(
        t => t.status === "Diproses"
    ).length;

    let selesai = tickets.filter(
        t => t.status === "Selesai"
    ).length;


    ambil("total").textContent = total;
    ambil("baru").textContent = baru;
    ambil("proses").textContent = proses;
    ambil("selesai").textContent = selesai;


    // MENGATUR TAMPILAN BERDASARKAN ROLE

    ambil("formPanel").classList.toggle(
        "hidden", role !== "pelapor"
    );

    ambil("assignmentPanel").classList.toggle(
        "hidden", role !== "kepala"
    );

    ambil("technicianPanel").classList.toggle(
        "hidden", role !== "teknisi"
    );

    ambil("reportPanel").classList.toggle(
        "hidden", role !== "kepala"
    );


    // PENCARIAN LAPORAN

    let kata = ambil("search").value.toLowerCase();

    let hasil = tickets.filter(t =>
        [
            t.id,
            t.nama,
            t.fasilitas,
            t.lokasi,
            t.status,
            t.teknisi
        ].join(" ").toLowerCase().includes(kata)
    );

    tampilkanDaftar("ticketList", hasil);


    // DAFTAR PENUGASAN KEPALA SARPRAS

    tampilkanDaftar(
        "assignmentList",
        tickets,
        "kepala"
    );


    // DAFTAR TUGAS TEKNISI

    let tugas = tickets.filter(t => t.teknisi !== "");

    tampilkanDaftar(
        "technicianList",
        tugas,
        "teknisi"
    );


    // REKAP PERFORMA TEKNISI

    let laporan = `
        <table>
            <tr>
                <th>Nama Teknisi</th>
                <th>Total Tugas</th>
                <th>Tugas Selesai</th>
            </tr>
    `;

    teknisi.forEach(nama => {

        let milik = tickets.filter(
            t => t.teknisi === nama
        );

        let jumlahSelesai = milik.filter(
            t => t.status === "Selesai"
        ).length;

        laporan += `
            <tr>
                <td>${aman(nama)}</td>
                <td>${milik.length}</td>
                <td>${jumlahSelesai}</td>
            </tr>
        `;
    });

    laporan += "</table>";

    ambil("performance").innerHTML = laporan;
}


// PENCARIAN OTOMATIS

ambil("search").addEventListener(
    "input",
    tampilkanData
);


// JALANKAN SISTEM

tampilkanData();
