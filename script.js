// ================= FIREBASE SETUP =================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, push, onValue, remove, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDDK_JPNuvm4JLYEQTCkQLSf5l-1whEuC0",
  authDomain: "optiline-2-f34c5.firebaseapp.com",
  databaseURL: "https://optiline-2-f34c5-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "optiline-2-f34c5",
  storageBucket: "optiline-2-f34c5.firebasestorage.app",
  messagingSenderId: "611319174397",
  appId: "1:611319174397:web:b62d39bea0cdc28f7b5a94",
  measurementId: "G-ZWJBSPK3N6"
};

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);
const skorRef = ref(db, "optiline_skor");

// ================= GLOBAL STATE =================
let gameActive = false;
let chart = null;

function rand(min, max){
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let levelConfig = {
  mudah: { jumlah: 20, waktu: 900,  poin: 10 },
  sedang:{ jumlah: 35, waktu: 1200, poin: 15 },
  susah: { jumlah: 50, waktu: 2100, poin: 20 }
};

let soalList = [];
let index    = 0;
let skor     = 0;
let waktu    = 0;
let timer    = null;
let level    = "";
let namaUser = "";

// ================= LANJUT KE LEVEL =================
window.lanjutKeLevel = function() {
  let input = document.getElementById("namaAwal");
  if (!input || input.value.trim() === "") {
    alert("Masukkan nama dulu!");
    return;
  }
  namaUser = input.value.trim();
  showPage("menu");
};

// ================= START GAME =================
window.startGame = function(lv) {
  gameActive = true;
  level = lv;
  index = 0;
  skor  = 0;

  let config = levelConfig[level];
  waktu    = config.waktu;
  soalList = generateSoal(config.jumlah);

  showPage("game");
  startTimer();
  tampilSoal();
};

// ================= TIMER =================
function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (!gameActive) return;
    waktu--;
    let menit = Math.floor(waktu / 60);
    let detik = waktu % 60;
    document.getElementById("levelTitle").innerText =
      `${namaUser} | ${level.toUpperCase()} | ${menit}:${detik.toString().padStart(2,"0")}`;
    if (waktu <= 0) selesaiGame();
  }, 1000);
}

// ================= SOAL =================
function generateSoal(n) {
  let arr = [];
  let konteks = [
    "Petani menerapkan sistem tumpang sari jagung dan kacang tanah",
    "Lahan pertanian menanam padi dan cabai secara bersamaan (tumpang sari)",
    "Petani mengelola kebun singkong dan kacang hijau dalam satu lahan",
    "Sistem tumpang sari jagung dan kedelai untuk meningkatkan hasil panen",
    "Budidaya sayuran bayam dan sawi dalam lahan terbatas dengan sistem tumpang sari",
    "Petani hortikultura menanam tomat dan cabai dalam satu lahan produktif",
    "Lahan pertanian memadukan tanaman padi dan kacang panjang",
    "Sistem tumpang sari jagung manis dan kacang tanah untuk efisiensi lahan"
  ];

  for (let i = 0; i < n; i++) {
    let a  = rand(3, 12);
    let b  = rand(2, 10);
    let k1 = rand(15, 60);
    let k2 = rand(15, 60);
    let tipe = Math.random();
    let ctx  = konteks[rand(0, konteks.length - 1)];
    let soal = "";

    if (tipe < 0.4) {
      soal = `${ctx}.\nKeuntungan produk X = ${a}, Y = ${b}.\n\nKeterbatasan:\n- bahan baku: x + y <= ${k1}\n- waktu produksi: 2x + y <= ${k2}\n\nTentukan keuntungan maksimum yang diperoleh!`;
    } else if (tipe < 0.75) {
      soal = `Diberikan fungsi tujuan:\nZ = ${a}x + ${b}y\n\nDengan kendala:\nx + y <= ${k1}\n2x + y <= ${k2}\nx >= 0, y >= 0\n\nTentukan nilai maksimum Z!`;
    } else {
      soal = `${ctx}.\n\nPerusahaan ingin memaksimalkan keuntungan.\n\nFungsi keuntungan:\nZ = ${a}x + ${b}y\n\nDengan kendala:\nx + y <= ${k1}\n2x + y <= ${k2}\nx >= 0, y >= 0\n\nTentukan nilai maksimum Z yang dapat diperoleh!`;
    }

    let titik = [];
    titik.push({ x: 0, y: 0 });
    titik.push({ x: k1, y: 0 });
    titik.push({ x: k2 / 2, y: 0 });
    titik.push({ x: 0, y: k1 });
    titik.push({ x: 0, y: k2 });
    let xPot = k2 - k1;
    let yPot = k1 - xPot;
    if (Number.isFinite(xPot) && Number.isFinite(yPot)) titik.push({ x: xPot, y: yPot });

    titik = titik.filter(t => t.x >= 0 && t.y >= 0 && t.x + t.y <= k1 && 2*t.x + t.y <= k2);

    let map = new Map();
    titik.forEach(t => map.set(`${t.x.toFixed(4)}-${t.y.toFixed(4)}`, t));
    titik = Array.from(map.values());
    if (titik.length === 0) titik = [{ x: 0, y: 0 }];

    let max = { nilai: -Infinity, x: 0, y: 0 };
    titik.forEach(t => {
      let z = a * t.x + b * t.y;
      if (z > max.nilai) max = { nilai: z, x: t.x, y: t.y };
    });

    arr.push({ soal, jawaban: Math.round(max.nilai), detail: { a, b, k1, k2, titik, max } });
  }
  return arr;
}

// ================= TAMPIL SOAL =================
function tampilSoal() {
  let s = soalList[index];
  document.getElementById("soal").innerHTML =
    `<h3>Soal ${index+1}</h3><pre class="soal-box">${s.soal}</pre>`;
  document.getElementById("jawaban").value = "";
  document.getElementById("jawaban").disabled = false;
  document.getElementById("feedback").innerHTML = "";
  updateProgress();
}

// ================= CEK =================
window.cekJawaban = function() {
  let input = document.getElementById("jawaban");
  let user  = parseFloat(input.value);

  if (isNaN(user)) { alert("Masukkan angka!"); return; }

  let data  = soalList[index];
  let benar = data.jawaban;
  let html  = "";

  if (Math.abs(user - benar) < 1) {
    skor += levelConfig[level].poin;
    html += "✅ Jawaban Benar<br><br>";
  } else {
    html += `❌ Jawaban Salah<br>Jawaban benar: <b>${benar}</b><br><br>`;
  }

  html += buatPembahasanLengkap(data);
  document.getElementById("feedback").innerHTML = html;
  input.disabled = true;
  document.getElementById("chart").style.display = "block";
  gambarGrafik(data);

  setTimeout(() => {
    if (index >= soalList.length - 1) {
      setTimeout(() => selesaiGame(), 300);
    }
  }, 500);
};

// ================= SELESAI =================
function selesaiGame() {
  document.getElementById("feedback").innerHTML = "";
  document.getElementById("chart").style.display = "none";
  if (!gameActive) return;
  gameActive = false;
  clearInterval(timer);

  let totalSoal = soalList.length;
  let skorMaks  = totalSoal * levelConfig[level].poin;
  let persen    = (skor / skorMaks) * 100;

  simpanSkor(); // 🔥 simpan ke Firebase

  let feedback = "";
  if (persen >= 85)      feedback = "🔥 Luar biasa! Kamu sangat menguasai materi program linear.";
  else if (persen >= 60) feedback = "👍 Bagus! Pemahaman sudah baik, tapi masih bisa ditingkatkan.";
  else if (persen >= 40) feedback = "⚠️ Cukup, perlu latihan lebih banyak terutama titik pojok.";
  else                   feedback = "💡 Jangan menyerah! Ulangi materi untuk memahami konsep maksimum.";

  let detailInfo = `
    <hr>
    <h3>📊 Ringkasan Hasil</h3>
    <p>✔ Total Soal: ${totalSoal}</p>
    <p>✔ Skor Kamu: ${skor}</p>
    <p>✔ Skor Maksimum: ${skorMaks}</p>
    <p>✔ Persentase: ${persen.toFixed(1)}%</p>
  `;

  document.getElementById("game").classList.add("hidden");
  document.getElementById("resultPanel").classList.remove("hidden");
  document.getElementById("resultPanel").innerHTML = `
    <div class="card">
      <h2>🎉 Hasil Akhir</h2>
      <h3>${namaUser}</h3>
      <p>Level: ${level.toUpperCase()}</p>
      <p><b>Skor: ${skor}</b></p>
      <p style="margin-top:10px;">${feedback}</p>
      ${detailInfo}
      <button onclick="kembaliKeMenu()" class="btn">🔙 Kembali ke Menu</button>
    </div>
  `;
}

// ================= PEMBAHASAN =================
function buatPembahasanLengkap(data) {
  let d    = data.detail;
  let html = `<hr><h3>📘 Pembahasan Lengkap</h3>`;

  html += `<b>1. Fungsi Tujuan</b><br>Z = ${d.a}x + ${d.b}y<br><br>`;
  html += `<b>2. Titik Pojok Daerah Feasible</b><br>`;
  html += `<table border="1" style="width:100%;border-collapse:collapse;color:#000;">
    <tr><th>Titik</th><th>Perhitungan Z</th><th>Nilai Z</th></tr>`;

  let maxZ      = -Infinity;
  let bestPoint = null;

  d.titik.forEach(t => {
    let z = d.a * t.x + d.b * t.y;
    if (z > maxZ) { maxZ = z; bestPoint = t; }
    html += `<tr>
      <td>(${t.x.toFixed(2)}, ${t.y.toFixed(2)})</td>
      <td>${d.a}(${t.x.toFixed(2)}) + ${d.b}(${t.y.toFixed(2)})</td>
      <td><b>${z.toFixed(2)}</b></td>
    </tr>`;
  });

  html += `</table><br>`;
  html += `<b>4. Analisis</b><br>`;
  if (bestPoint) html += `Nilai Z terbesar pada titik <b>(${bestPoint.x.toFixed(2)}, ${bestPoint.y.toFixed(2)})</b>.<br>`;
  html += `Program linear mencapai optimum di titik pojok.<br><br>`;
  html += `<b>5. Kesimpulan Akhir</b><br>Z maksimum = <b>${maxZ.toFixed(2)}</b><br>`;

  return html;
}

// ================= NEXT SOAL =================
window.nextSoal = function() {
  index++;
  if (index >= soalList.length) { selesaiGame(); return; }
  tampilSoal();
  document.getElementById("jawaban").disabled = false;
  if (chart) { chart.destroy(); chart = null; }
  document.getElementById("chart").style.display = "none";
};

// ================= GRAFIK =================
function gambarGrafik(data) {
  let d = data.detail;
  let garis1 = [{ x:0, y:d.k1 }, { x:d.k1, y:0 }];
  let garis2 = [{ x:0, y:d.k2 }, { x:d.k2/2, y:0 }];
  let titik  = d.titik.map(t => ({ x:t.x, y:t.y }));
  if (chart) chart.destroy();
  let ctx = document.getElementById("chart").getContext("2d");
  chart = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        { label: "x + y = k1", data: garis1, showLine: true },
        { label: "2x + y = k2", data: garis2, showLine: true },
        { label: "Titik Pojok", data: titik, pointRadius: 5 }
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: { type:"linear", position:"bottom", title:{ display:true, text:"X" } },
        y: { title:{ display:true, text:"Y" } }
      }
    }
  });
}

// ================= PROGRESS =================
function updateProgress() {
  let total   = soalList.length;
  let current = index + 1;
  document.getElementById("progressText").innerText = `Soal ${current} / ${total}`;
  document.getElementById("progressBar").style.width = ((current / total) * 100) + "%";
}

// ================= SHOW PAGE =================
window.showPage = function(page) {
  ["landing","menuLevel","game","resultPanel","dashboard"].forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });
  if (page === "home")      document.getElementById("landing").classList.remove("hidden");
  if (page === "menu")      document.getElementById("menuLevel").classList.remove("hidden");
  if (page === "game")      document.getElementById("game").classList.remove("hidden");
  if (page === "dashboard") {
    document.getElementById("dashboard").classList.remove("hidden");
    tampilDashboard();
    tampilLeaderboard();
  }
};

// ================= KEMBALI KE MENU =================
window.kembaliKeMenu = function() {
  index = 0; skor = 0; waktu = 0;
  if (chart) { chart.destroy(); chart = null; }
  showPage("menu");
};

// ================= SIMPAN SKOR KE FIREBASE =================
function simpanSkor() {
  let entry = {
    nama:  namaUser,
    level: level,
    skor:  skor,
    waktu: new Date().toLocaleString("id-ID")
  };

  push(skorRef, entry)
    .then(() => console.log("✅ Skor tersimpan ke Firebase:", entry))
    .catch(err => {
      console.error("❌ Gagal simpan ke Firebase:", err);
      // fallback ke localStorage jika Firebase gagal
      let local = JSON.parse(localStorage.getItem("optiline_backup") || "[]");
      local.push(entry);
      localStorage.setItem("optiline_backup", JSON.stringify(local));
    });
}

// ================= TAMPIL DASHBOARD (realtime) =================
function tampilDashboard() {
  let box = document.getElementById("dashboardList");
  box.innerHTML = `<p>⏳ Memuat data...</p>`;

  onValue(skorRef, (snapshot) => {
    let html = "";
    if (!snapshot.exists()) {
      box.innerHTML = "<p>Belum ada data</p>";
      return;
    }

    let arr = [];
    snapshot.forEach(child => arr.push({ key: child.key, ...child.val() }));

    // tampilkan 10 terbaru (urutan waktu masuk)
    let recent = arr.slice(-10).reverse();

    html = `
      <table border="1" style="width:100%;border-collapse:collapse;">
        <tr><th>Nama</th><th>Level</th><th>Skor</th><th>Waktu</th></tr>
    `;
    recent.forEach(d => {
      html += `<tr>
        <td>${d.nama}</td>
        <td>${d.level}</td>
        <td>${d.skor}</td>
        <td>${d.waktu}</td>
      </tr>`;
    });
    html += "</table>";

    box.innerHTML = html;
  }, { onlyOnce: true });
}

// ================= TAMPIL LEADERBOARD (realtime) =================
function tampilLeaderboard() {
  let container = document.getElementById("leaderboard");
  if (!container) return;
  container.innerHTML = `<p>⏳ Memuat leaderboard...</p>`;

  onValue(skorRef, (snapshot) => {
    if (!snapshot.exists()) {
      container.innerHTML = "<p>Belum ada data leaderboard</p>";
      return;
    }

    let arr = [];
    snapshot.forEach(child => arr.push(child.val()));

    arr.sort((a, b) => b.skor - a.skor);
    let top = arr.slice(0, 5);

    let html = `
      <table border="1" style="width:100%;border-collapse:collapse;">
        <tr><th>Rank</th><th>Nama</th><th>Skor</th><th>Level</th></tr>
    `;
    top.forEach((d, i) => {
      let medal = ["🥇","🥈","🥉","4️⃣","5️⃣"][i];
      html += `<tr>
        <td>${medal}</td>
        <td>${d.nama}</td>
        <td>${d.skor}</td>
        <td>${d.level}</td>
      </tr>`;
    });
    html += "</table>";

    container.innerHTML = html;
  }, { onlyOnce: true });
}

// ================= RESET DASHBOARD =================
window.resetDashboard = function() {
  if (confirm("Yakin ingin hapus SEMUA data dari server?")) {
    remove(skorRef)
      .then(() => {
        alert("✅ Semua data berhasil dihapus.");
        tampilDashboard();
        tampilLeaderboard();
      })
      .catch(err => alert("❌ Gagal hapus data: " + err.message));
  }
};

// ================= EXPORT EXCEL =================
window.exportExcel = function() {
  get(skorRef).then(snapshot => {
    if (!snapshot.exists()) { alert("Data masih kosong!"); return; }

    let arr = [];
    snapshot.forEach(child => arr.push(child.val()));

    let header = ["Nama","Level","Skor","Waktu"];
    let rows   = arr.map(d => [d.nama, d.level, d.skor, d.waktu]);

    let csv = [header, ...rows].map(e => e.join(",")).join("\n");
    let blob = new Blob([csv], { type:"text/csv;charset=utf-8;" });
    let url  = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "rekap_nilai_optiline.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }).catch(err => alert("❌ Gagal export: " + err.message));
};

// ================= PIN GURU =================
const KODE_PIN_GURU = "1234"; // 🔑 Ganti PIN di sini

window.bukaDashboardGuru = function() {
  document.getElementById("inputPin").value = "";
  document.getElementById("pinFeedback").innerHTML = "";
  document.getElementById("modalPin").classList.remove("hidden");
  setTimeout(() => document.getElementById("inputPin").focus(), 100);
};

window.tutupModalPin = function() {
  document.getElementById("modalPin").classList.add("hidden");
};

window.cekPin = function() {
  let inputPin = document.getElementById("inputPin").value.trim();
  let feedback = document.getElementById("pinFeedback");

  if (inputPin === KODE_PIN_GURU) {
    feedback.innerHTML = `<span class="pin-success">✅ PIN benar! Memuat dashboard...</span>`;
    setTimeout(() => {
      tutupModalPin();
      showPage("dashboard");
    }, 700);
  } else {
    feedback.innerHTML = `<span class="pin-error">❌ PIN salah! Coba lagi.</span>`;
    document.getElementById("inputPin").value = "";
    document.getElementById("inputPin").focus();
  }
};

document.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && !document.getElementById("modalPin").classList.contains("hidden")) {
    cekPin();
  }
});