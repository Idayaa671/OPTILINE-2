let gameActive = false;
let chart = null; 
function rand(min, max){
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let levelConfig = {
  mudah: { jumlah: 20, waktu: 900, poin: 10 },
  sedang: { jumlah: 35, waktu: 1200, poin: 15 },
  susah: { jumlah: 50, waktu: 2100, poin: 20 }
};

let soalList = [];
let index = 0;
let skor = 0;
let waktu = 0;
let timer = null;
let level = "";
let namaUser = "";

// ================= LANJUT KE LEVEL =================

function lanjutKeLevel() {

  let input = document.getElementById("namaAwal");

  if (!input || input.value.trim() === "") {
    alert("Masukkan nama dulu!");
    return;
  }

  namaUser = input.value.trim();

  showPage("menu");
}


// ================= START GAME =================
function startGame(lv){
gameActive = true;
  level = lv;
  index = 0;
  skor = 0;

  let config = levelConfig[level];

  waktu = config.waktu;
  soalList = generateSoal(config.jumlah);

  showPage("game");

  startTimer();
  tampilSoal();
}

// ================= TIMER =================
function startTimer() {
  clearInterval(timer);

  timer = setInterval(() => {

  if (!gameActive) return;

  waktu--;

    let menit = Math.floor(waktu / 60);
    let detik = waktu % 60;

    document.getElementById("levelTitle").innerText =
      `${namaUser} | ${level.toUpperCase()} | ${menit}:${detik.toString().padStart(2, "0")}`;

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

    let a = rand(3, 12);
    let b = rand(2, 10);
    let k1 = rand(15, 60);
    let k2 = rand(15, 60);

    let tipe = Math.random();

    let ctx = konteks[rand(0, konteks.length - 1)];

    let soal = "";

    if (tipe < 0.4) {
      soal = `
${ctx}.
Keuntungan produk X = ${a}, Y = ${b}.

Keterbatasan:
- bahan baku: x + y <= ${k1}
- waktu produksi: 2x + y <= ${k2}

Tentukan keuntungan maksimum yang diperoleh!
`;
    }

    else if (tipe < 0.75) {
      soal = `
Diberikan fungsi tujuan:
Z = ${a}x + ${b}y

Dengan kendala:
x + y <= ${k1}
2x + y <= ${k2}
x >= 0, y >= 0

Tentukan nilai maksimum Z!
`;
    }

    else {
      soal = `
${ctx}.

Perusahaan ingin memaksimalkan keuntungan.

Fungsi keuntungan:
Z = ${a}x + ${b}y

Dengan kendala:
x + y <= ${k1}
2x + y <= ${k2}
x >= 0, y >= 0

Tentukan nilai maksimum Z yang dapat diperoleh!
`;
    }

    // ================= TITIK KANDIDAT (FIX TOTAL) =================
    // ================= TITIK POJOK LENGKAP & VALID =================
let titik = [];

// 1. titik sumbu (boundary non-negatif)
titik.push({ x: 0, y: 0 });

// potong dengan sumbu X (y = 0)
titik.push({ x: k1, y: 0 });
titik.push({ x: k2 / 2, y: 0 });

// potong dengan sumbu Y (x = 0)
titik.push({ x: 0, y: k1 });
titik.push({ x: 0, y: k2 });

// 2. titik potong antar kendala
// x + y = k1
// 2x + y = k2
let xPot = k2 - k1;
let yPot = k1 - xPot;

if (Number.isFinite(xPot) && Number.isFinite(yPot)) {
  titik.push({ x: xPot, y: yPot });
}

// ================= FILTER FEASIBLE =================
titik = titik.filter(t =>
  t.x >= 0 &&
  t.y >= 0 &&
  t.x + t.y <= k1 &&
  2 * t.x + t.y <= k2
);

// ================= HAPUS DUPLIKAT =================
let map = new Map();

titik.forEach(t => {
  let key = `${t.x.toFixed(4)}-${t.y.toFixed(4)}`;
  map.set(key, t);
});

titik = Array.from(map.values());

// fallback aman
if (titik.length === 0) {
  titik = [{ x: 0, y: 0 }];
}

    // ================= HITUNG MAKSIMUM =================
    let max = { nilai: -Infinity, x: 0, y: 0 };

    titik.forEach(t => {
  let z = a * t.x + b * t.y;
  if (z > max.nilai) {
    max = { nilai: z, x: t.x, y: t.y };
  }
});

    arr.push({
      soal,
      jawaban: Math.round(max.nilai),
      detail: {
  a, b, k1, k2,
  titik: titik,
  max
}
    });
  }

  return arr;
}

// ================= TAMPIL SOAL =================
function tampilSoal(){
  let s = soalList[index];

  document.getElementById("soal").innerHTML =
  `<h3>Soal ${index+1}</h3>
   <pre class="soal-box">${s.soal}</pre>`;

  document.getElementById("jawaban").value = "";
  document.getElementById("jawaban").disabled = false;
  document.getElementById("feedback").innerHTML = "";

  updateProgress(); // 🔥 TAMBAHAN
}

// ================= CEK =================

function cekJawaban(){

  let input = document.getElementById("jawaban");
  let user = parseFloat(input.value);

  if(isNaN(user)){
    alert("Masukkan angka!");
    return;
  }

  let data = soalList[index];
  let benar = data.jawaban;

  let html = "";

  if(Math.abs(user - benar) < 1){
    skor += levelConfig[level].poin;
    html += "✅ Jawaban Benar<br><br>";
  }else{
    html += `❌ Jawaban Salah<br>`;
    html += `Jawaban benar: <b>${benar}</b><br><br>`;
  }

  html += buatPembahasanLengkap(data);

  // 🔥 tampilkan feedback dulu
  document.getElementById("feedback").innerHTML = html;

  input.disabled = true;

  document.getElementById("chart").style.display = "block";
  gambarGrafik(data);

  // 🔥 JANGAN langsung lanjut
  setTimeout(() => {

    // kalau soal terakhir → selesai
    if(index >= soalList.length - 1){

  setTimeout(() => {
    selesaiGame();
  }, 300);

  return;
}

  }, 500);
}


// ================= SELESAI =================
function selesaiGame() {
  document.getElementById("feedback").innerHTML = "";
document.getElementById("chart").style.display = "none";

  if (!gameActive) return; // cegah double call
  gameActive = false;

  clearInterval(timer);

  let totalSoal = soalList.length;
  let skorMaks = totalSoal * levelConfig[level].poin;
  let persen = (skor / skorMaks) * 100;
simpanSkor();
  let feedback = "";

  if (persen >= 85) {
    feedback = "🔥 Luar biasa! Kamu sangat menguasai materi program linear.";
  } else if (persen >= 60) {
    feedback = "👍 Bagus! Pemahaman sudah baik, tapi masih bisa ditingkatkan.";
  } else if (persen >= 40) {
    feedback = "⚠️ Cukup, perlu latihan lebih banyak terutama titik pojok.";
  } else {
    feedback = "💡 Jangan menyerah! Ulangi materi untuk memahami konsep maksimum.";
  }

  // tambahan insight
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

      <button onclick="kembaliKeMenu()" class="btn">
        🔙 Kembali ke Menu
      </button>
    </div>
  `;
}


// ================= UTIL =================//
  
function buatPembahasanLengkap(data){

  let d = data.detail;

  let html = `<hr><h3>📘 Pembahasan Lengkap</h3>`;

  // ================= 1. FUNGSI TUJUAN =================
  html += `<b>1. Fungsi Tujuan</b><br>`;
  html += `Z = ${d.a}x + ${d.b}y<br><br>`;

  // ================= 2. TITIK POJOK =================
  html += `<b>2. Titik Pojok Daerah Feasible</b><br>`;

  if(!d.titik || d.titik.length === 0){
    html += "Tidak ada titik ditemukan<br>";
  } else {
    d.titik.forEach((t,i)=>{
      html += `Titik ${i+1}: (${t.x.toFixed(2)}, ${t.y.toFixed(2)})<br>`;
    });
  }

  html += `<br>`;

  // ================= 3. SUBSTITUSI =================
  html += `<b>3. Substitusi ke Fungsi Tujuan</b><br>`;

  html += `<table border="1" style="margin:auto; border-collapse:collapse;">
    <tr>
      <th>Titik</th>
      <th>Perhitungan Z</th>
      <th>Hasil</th>
    </tr>`;

  let maxZ = -Infinity;
  let bestPoint = null;

  d.titik.forEach(t=>{

    let z = d.a*t.x + d.b*t.y;

    if(z > maxZ){
      maxZ = z;
      bestPoint = t;
    }

    html += `
    <tr>
      <td>(${t.x.toFixed(2)}, ${t.y.toFixed(2)})</td>
      <td>${d.a}(${t.x.toFixed(2)}) + ${d.b}(${t.y.toFixed(2)})</td>
      <td><b>${z.toFixed(2)}</b></td>
    </tr>`;
  });

  html += `</table><br>`;

  // ================= 4. ANALISIS =================
  html += `<b>4. Analisis</b><br>`;

  if(bestPoint){
    html += `
    Nilai Z dibandingkan di setiap titik pojok daerah feasible.<br>
    Nilai terbesar terjadi pada titik <b>(${bestPoint.x.toFixed(2)}, ${bestPoint.y.toFixed(2)})</b>.<br>
    `;
  }

  html += `Program linear mencapai optimum di titik pojok.<br><br>`;

  // ================= 5. KESIMPULAN =================
  html += `<b>5. Kesimpulan Akhir</b><br>`;
  html += `Z maksimum = <b>${maxZ.toFixed(2)}</b><br>`;

  return html;
}

function nextSoal(){

  index++;

  if(index >= soalList.length){
    selesaiGame();
    return;
  }

  tampilSoal();

  document.getElementById("jawaban").disabled = false;

  // 🔥 RESET GRAFIK
  if(chart){
    chart.destroy();
    chart = null;
  }

  document.getElementById("chart").style.display = "none";
}

function gambarGrafik(data){

  let d = data.detail;

  // titik untuk garis
  let garis1 = [
    {x:0, y:d.k1},
    {x:d.k1, y:0}
  ];

  let garis2 = [
    {x:0, y:d.k2},
    {x:d.k2/2, y:0}
  ];

  // titik pojok
  let titik = d.titik.map(t => ({x:t.x, y:t.y}));

  // hapus chart lama
  if(chart){
    chart.destroy();
  }

  let ctx = document.getElementById("chart").getContext("2d");

  chart = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "x + y = k1",
          data: garis1,
          showLine: true
        },
        {
          label: "2x + y = k2",
          data: garis2,
          showLine: true
        },
        {
          label: "Titik Pojok",
          data: titik,
          pointRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: {
          type: "linear",
          position: "bottom",
          title: {display:true, text:"X"}
        },
        y: {
          title: {display:true, text:"Y"}
        }
      }
    }
  });
}

function updateProgress(){
  let total = soalList.length;
  let current = index + 1;

  document.getElementById("progressText").innerText =
    `Soal ${current} / ${total}`;

  let persen = (current / total) * 100;
  document.getElementById("progressBar").style.width = persen + "%";
}

let state = "home";

function showPage(page){

  document.getElementById("landing").classList.add("hidden");
  document.getElementById("menuLevel").classList.add("hidden");
  document.getElementById("game").classList.add("hidden");
  document.getElementById("resultPanel").classList.add("hidden");
document.getElementById("dashboard").classList.add("hidden");

  if(page === "home"){
    document.getElementById("landing").classList.remove("hidden");
  }

  if(page === "menu"){
    document.getElementById("menuLevel").classList.remove("hidden");
    tampilDashboard(); // 🔥 otomatis muncul dashboard
  }

  if(page === "game"){
    document.getElementById("game").classList.remove("hidden");
  }

  if(page === "dashboard"){
  document.getElementById("dashboard").classList.remove("hidden");
  tampilDashboard();
  tampilLeaderboard(); // 🔥 penting
}
  
}

function getFeedback(){

  let persen = (skor / (soalList.length * levelConfig[level].poin)) * 100;

  if(persen >= 80){
    return "🔥 Sangat Hebat! Kamu menguasai materi ini dengan baik.";
  }
  if(persen >= 50){
    return "👍 Bagus! Tapi masih bisa ditingkatkan lagi.";
  }
  return "💡 Jangan menyerah! Coba ulangi untuk hasil lebih baik.";

}
function kembaliKeMenu(){

  index = 0;
  skor = 0;
  waktu = 0;

  if(chart){
    chart.destroy();
    chart = null;
  }

  showPage("menu");
}

function simpanSkor(){

  let data = JSON.parse(localStorage.getItem("optiline_data") || "[]");

  data.push({
    nama: namaUser,
    level: level,
    skor: skor,
    waktu: new Date().toLocaleString()
  });

  localStorage.setItem("optiline_data", JSON.stringify(data));
console.log("DATA TERSIMPAN:", data); // 🔥 cek ini
  tampilDashboard();
  tampilLeaderboard(); 
}

function tampilDashboard(){

  let data = JSON.parse(localStorage.getItem("optiline_data") || "[]");

  let html = "";

  if(data.length === 0){
    html = "<p>Belum ada data</p>";
  } else {

    html = `
    <table border="1" style="width:100%; border-collapse:collapse;">
      <tr>
        <th>Nama</th>
        <th>Level</th>
        <th>Skor</th>
        <th>Waktu</th>
      </tr>
    `;

    data.slice(-10).reverse().forEach(d=>{
      html += `
      <tr>
        <td>${d.nama}</td>
        <td>${d.level}</td>
        <td>${d.skor}</td>
        <td>${d.waktu}</td>
      </tr>
      `;
    });

    html += "</table>";
  }

  document.getElementById("dashboardList").innerHTML = html;
}    

function tampilLeaderboard(){

  let data = JSON.parse(localStorage.getItem("optiline_data") || "[]");

  let container = document.getElementById("leaderboard");

  if(!container) return;

  if(data.length === 0){
    container.innerHTML = "<p>Belum ada data leaderboard</p>";
    return;
  }

  // sort dari skor terbesar
  data.sort((a,b) => b.skor - a.skor);

  let top = data.slice(0,5);

  let html = `
    <table border="1" style="width:100%; border-collapse:collapse;">
      <tr>
        <th>Rank</th>
        <th>Nama</th>
        <th>Skor</th>
        <th>Level</th>
      </tr>
  `;

  top.forEach((d, i) => {
    html += `
      <tr>
        <td>${i+1}</td>
        <td>${d.nama}</td>
        <td>${d.skor}</td>
        <td>${d.level}</td>
      </tr>
    `;
  });

  html += "</table>";

  container.innerHTML = html;
}

function resetDashboard(){

  if(confirm("Yakin ingin hapus semua data?")){
    localStorage.removeItem("optiline_data");
    tampilDashboard();
    tampilLeaderboard();
  }
}
document.addEventListener("DOMContentLoaded", () => {

  let input = document.getElementById("fileInput");

  if(!input) return;

  input.addEventListener("change", function(e){

    let file = e.target.files[0];
    if(!file) return;

    let reader = new FileReader();

    reader.onload = function(event){

      let rows = event.target.result.split("\n");
      let data = JSON.parse(localStorage.getItem("optiline_data") || "[]");

      rows.forEach(r=>{
        let c = r.split(",");
        if(c.length >= 3){
          data.push({
            nama: c[0],
            level: c[1],
            skor: parseInt(c[2]),
            waktu: new Date().toLocaleString()
          });
        }
      });

      localStorage.setItem("optiline_data", JSON.stringify(data));

      tampilDashboard();
      tampilLeaderboard();
    };

    reader.readAsText(file);
  });

});

function exportExcel(){

  let data = JSON.parse(localStorage.getItem("optiline_data") || "[]");

  if(data.length === 0){
    alert("Data masih kosong!");
    return;
  }

  let header = ["Nama", "Level", "Skor", "Waktu"];
  let rows = data.map(d => [
    d.nama,
    d.level,
    d.skor,
    d.waktu
  ]);

  let csvContent = [header, ...rows]
    .map(e => e.join(","))
    .join("\n");

  let blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  let url = URL.createObjectURL(blob);

  let link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "rekap_nilai_optiline.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}