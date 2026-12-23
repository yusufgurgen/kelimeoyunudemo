// SORULAR 
const SORULAR = [
  { cevap: "FARE", ipucu: "Ekrandaki imleci hareket ettirmeye ve tıklamaya yarayan donanım" },
  { cevap: "VERİ", ipucu: "Bilgisayarın işlediği, henüz anlam kazandırılmamış ham bilgi" },
  { cevap: "EKRAN", ipucu: "Bilgisayardaki görüntüyü bize gösteren çıkış birimi" },
  { cevap: "ŞİFRE", ipucu: "Hesaplarımızı korumak için kimseyle paylaşmamamız gereken gizli karakter dizisi" },
  { cevap: "VİRÜS", ipucu: "Kendini kopyalayarak bilgisayara zarar veren kötü amaçlı yazılım" },
  { cevap: "KLAVYE", ipucu: "Harf ve rakam tuşlarıyla bilgisayara yazı girmemizi sağlayan donanım" },
  { cevap: "YAZICI", ipucu: "Bilgisayardaki belgeyi kâğıda aktaran çıkış birimi" },
  { cevap: "İŞLEMCİ", ipucu: "Bilgisayarın beyni sayılan, komutları yürüten parça (CPU)" },
  { cevap: "YAZILIM", ipucu: "Bilgisayarın elle tutulamayan kısmı: programların genel adı" },
  { cevap: "İNTERNET", ipucu: "Dünyadaki bilgisayar ağlarını birbirine bağlayan dev ağ" },
  { cevap: "TARAYICI", ipucu: "Web sitelerini açmak için kullanılan program; Chrome ve Firefox gibi" },
  { cevap: "ALGORİTMA", ipucu: "Bir problemi çözmek için izlenen sıralı adımların tümü" },
  { cevap: "ANTİVİRÜS", ipucu: "Zararlı yazılımları bulup temizleyen koruyucu program" },
  { cevap: "BİLGİSAYAR", ipucu: "Verileri alan, işleyen, saklayan ve sonuç üreten elektronik cihaz" },
  { cevap: "SİMÜLASYON", ipucu: "Gerçek bir olayın bilgisayar ortamında taklit edilmesi; uçuş eğitiminde de kullanılır" },
];

// AYARLAR
const SURE = 240;         // saniye
const SORU_PUANI = 10;
const HARF_CEZASI = 2;
const YANLIS_CEZASI = 1;
const TUSLAR = ["ERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZCVBNMÖÇ"];

// OYUN DEĞİŞKENLERİ
let sorular = [];     // karıştırılmış sorular
let sira = 0;         // kaçıncı soru
let puan = 0;         // toplam puan
let kalan = SURE;     // kalan süre
let deger = 0;        // sorunun o anki puanı
let harfler = [];     // kutulardaki harfler
let acik = [];        // Harf al ile açılan kutular
let sonuclar = [];    // bitiş ekranındaki liste
let bekliyor = true;  // soru kapalıyken true olur süre durur
let sayac;

// Kısa yol
function el(id) {
  return document.getElementById(id);
}

// Robotun yüzünü ve sözünü değiştirir
function robot(yuz, mesaj) {
  el("robot").src = "images/robot-" + yuz + ".svg";
  el("balon").textContent = mesaj;
}

// Üç ekrandan sadece birini gösterir
function ekranGoster(ad) {
  el("giris").hidden = true;
  el("oyun").hidden = true;
  el("bitis").hidden = true;
  el(ad).hidden = false;
}

// Diziyi rastgele karıştırır
function karistir(dizi) {
  for (let i = dizi.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const gecici = dizi[i];
    dizi[i] = dizi[j];
    dizi[j] = gecici;
  }
}

// OYUNU BAŞLAT
function oyunuBaslat() {
  sorular = SORULAR.slice(); // listenin kopyası
  karistir(sorular);
  // Kısa kelimeden uzun kelimeye sırala
  sorular.sort((a, b) => a.cevap.length - b.cevap.length);

  sira = 0;
  puan = 0;
  kalan = SURE;
  sonuclar = [];

  ekranGoster("oyun");
  soruyuGoster();
  clearInterval(sayac);
  sayac = setInterval(saniyeGecti, 1000);
}

function saniyeGecti() {
  if (bekliyor) return;
  kalan--;
  bilgiyiYaz();
  if (kalan <= 0) oyunuBitir();
}

// SORUYU EKRANA GETİR
function soruyuGoster() {
  const soru = sorular[sira];
  harfler = [];
  acik = [];
  for (let i = 0; i < soru.cevap.length; i++) {
    harfler.push("");
    acik.push(false);
  }
  deger = SORU_PUANI;
  bekliyor = false;

  el("ipucu").textContent = soru.ipucu;
  el("kutular").className = "";
  el("cevapla").textContent = "Cevapla";
  el("harfAl").disabled = false;
  el("pas").disabled = false;
  robot("dusunen", soru.cevap.length + " harfli bir kelime arıyoruz.");
  kutulariCiz();
  bilgiyiYaz();
}

function kutulariCiz() {
  let html = "";
  for (let i = 0; i < harfler.length; i++) {
    let sinif = "kutu";
    if (harfler[i] === "") sinif += " bos";
    if (acik[i]) sinif += " acik";
    html += "<span class='" + sinif + "'>" + harfler[i] + "</span>";
  }
  el("kutular").innerHTML = html;
}

function bilgiyiYaz() {
  const dakika = Math.floor(kalan / 60);
  let saniye = kalan % 60;
  if (saniye < 10) saniye = "0" + saniye;

  el("soruNo").textContent = (sira + 1) + "/" + sorular.length;
  el("sure").textContent = dakika + ":" + saniye;
  el("puan").textContent = puan;
  el("deger").textContent = "Bu soru " + deger + " puan";
}

// HARF YAZ VE SİL
function harfYaz(harf) {
  if (bekliyor) return;
  const bosYer = harfler.indexOf("");
  if (bosYer === -1) return; // boş kutu kalmadı
  harfler[bosYer] = harf;
  kutulariCiz();
}

function harfSil() {
  if (bekliyor) return;
  // Sondan başa doğru, oyuncunun yazdığı ilk harfi sil
  for (let i = harfler.length - 1; i >= 0; i--) {
    if (harfler[i] !== "" && !acik[i]) {
      harfler[i] = "";
      break;
    }
  }
  kutulariCiz();
}

// Oyuncunun yazdıklarını siler açılan harfler kalır
function tahminiTemizle() {
  for (let i = 0; i < harfler.length; i++) {
    if (!acik[i]) harfler[i] = "";
  }
}

// HARF AL rastgele bir kutuyu açar
function harfAl() {
  let i = Math.floor(Math.random() * acik.length);
  while (acik[i]) {
    i = Math.floor(Math.random() * acik.length);
  }
  acik[i] = true;
  harfler[i] = sorular[sira].cevap[i];
  tahminiTemizle();
  deger = Math.max(0, deger - HARF_CEZASI);

  if (!acik.includes(false)) {
    soruyuKapat(false, "Bütün harfler açıldı, puan yok.");
  } else {
    kutulariCiz();
    bilgiyiYaz();
  }
}

// CEVABI KONTROL ET
function cevapla() {
  if (bekliyor) {
    sonrakiSoru();
  } else if (harfler.includes("")) {
    robot("dusunen", "Önce bütün kutuları doldur.");
  } else if (harfler.join("") === sorular[sira].cevap) {
    soruyuKapat(true, "Doğru! " + deger + " puan kazandın.");
  } else {
    deger = Math.max(0, deger - YANLIS_CEZASI);
    robot("uzgun", "Olmadı, bir daha dene.");
    tahminiTemizle();
    kutulariCiz();
    bilgiyiYaz();
  }
}

function pasGec() {
  soruyuKapat(false, "Cevap " + sorular[sira].cevap + " olacaktı.");
}

// SORUYU KAPAT puanı ekler ve cevabı gösterir
function soruyuKapat(bildi, mesaj) {
  bekliyor = true;
  const cevap = sorular[sira].cevap;
  if (bildi) {
    puan += deger;
    sonuclar.push({ cevap: cevap, sonuc: "+" + deger });
    el("kutular").className = "dogru";
    robot("mutlu", mesaj);
  } else {
    sonuclar.push({ cevap: cevap, sonuc: "Bilinmedi" });
    el("kutular").className = "kacti";
    robot("uzgun", mesaj);
  }

  harfler = cevap.split("");
  kutulariCiz();
  bilgiyiYaz();
  el("deger").textContent = "Süre durdu. Hazır olunca devam et.";
  el("cevapla").textContent = "Devam et";
  el("harfAl").disabled = true;
  el("pas").disabled = true;
}

function sonrakiSoru() {
  sira++;
  if (sira < sorular.length) {
    soruyuGoster();
  } else {
    oyunuBitir();
  }
}

// OYUNU BİTİR
function oyunuBitir() {
  clearInterval(sayac);
  bekliyor = true;

  let html = "";
  for (const s of sonuclar) {
    html += "<li><span>" + s.cevap + "</span><b>" + s.sonuc + "</b></li>";
  }
  el("liste").innerHTML = html;

  el("sonucBaslik").textContent = kalan <= 0 ? "Süre doldu!" : "Oyun bitti!";
  el("sonucPuan").textContent = "Toplam puanın: " + puan;
  ekranGoster("bitis");

  // Rekor tarayıcıda saklanır
  const rekor = Number(localStorage.getItem("rekor"));
  if (puan > rekor) {
    localStorage.setItem("rekor", puan);
    robot("mutlu", "Yeni rekor, tebrikler!");
  } else {
    robot("dusunen", "Rekorun " + rekor + " puan. Bir tur daha?");
  }
}

// EKRAN KLAVYESİNİ OLUŞTUR
function klavyeyiCiz() {
  let html = "";
  for (const satir of TUSLAR) {
    html += "<div class='sira'>";
    for (const harf of satir) {
      html += "<button onclick=\"harfYaz('" + harf + "')\">" + harf + "</button>";
    }
    html += "</div>";
  }
  el("klavye").innerHTML = html + "<button class='sil' onclick='harfSil()'>Sil</button>";
}

// BİLGİSAYAR KLAVYESİ
document.addEventListener("keydown", function (olay) {
  if (el("oyun").hidden) return;
  const harf = olay.key.toLocaleUpperCase("tr"); // i -> İ, ı -> I

  if (olay.key === "Enter") {
    olay.preventDefault(); // tıklanan düğme tekrar çalışmasın
    cevapla();
  } else if (olay.key === "Backspace") {
    harfSil();
  } else if (harf.length === 1 && TUSLAR.join("").includes(harf)) {
    harfYaz(harf);
  }
});

// DÜĞMELER
el("basla").onclick = oyunuBaslat;
el("tekrar").onclick = oyunuBaslat;
el("harfAl").onclick = harfAl;
el("pas").onclick = pasGec;
el("cevapla").onclick = cevapla;

klavyeyiCiz();
