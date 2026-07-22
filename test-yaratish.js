const HARFLAR = ['A', 'B', 'C', 'D'];
let draftSavollar = [];
let tahrirlanayotganTestId = null;
let tahrirlanayotganYaratilganVaqt = null;

document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  const f = await joriyFoydalanuvchi();
  const asosiy = document.getElementById('yaratish-sahifa');

  if (!f) {
    asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🔒</span>
      Test yaratish uchun tizimga kiring. <a href="kirish.html">Kirish</a></div>`;
    return;
  }
  if (!oqituvchimi(f)) {
    asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🚫</span>
      Test yaratish faqat o'qituvchilar uchun. Ro'yxatdan o'tishda "Sinf" sifatida "O'qituvchi"ni tanlashingiz mumkin.
      <br><a href="testlar.html">Testlar ro'yxatiga qaytish</a></div>`;
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  tahrirlanayotganTestId = urlParams.get('id');
  let mavjudTest = null;
  if (tahrirlanayotganTestId) {
    mavjudTest = await testIdBoyicha(tahrirlanayotganTestId);
    if (!mavjudTest || mavjudTest.muallifId !== f.id) {
      asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🚫</span>Bu testni tahrirlash huquqingiz yo'q.</div>`;
      return;
    }
  }

  asosiy.innerHTML = `
    <div class="testlar-sarlavha-qator"><h1>${mavjudTest ? 'Testni tahrirlash' : 'Yangi test'}</h1></div>
    <div class="yaratish-karta">
      <div class="maydon-test">
        <label>Test nomi</label>
        <input type="text" id="test-sarlavha" placeholder="Masalan: Matematika — Kasrlar">
      </div>
      <div class="maydon-test">
        <label>Fan</label>
        <select id="test-fan">
          ${FANLAR_ROYXATI.map(fan => `<option>${escapeHtml(fan)}</option>`).join('')}
        </select>
      </div>
      <div class="maydon-test">
        <label>Vaqt chegarasi (daqiqa) — ixtiyoriy, cheklovsiz bo'lsa bo'sh qoldiring</label>
        <input type="text" id="test-vaqt" placeholder="Masalan: 10" inputmode="numeric">
      </div>
      <div id="savol-bloklari"></div>
      <button class="tugma tugma--chiziqli" id="savol-qoshish-btn" style="width:100%;justify-content:center;margin-top:14px">+ Savol qo'shish</button>
      <button class="tugma tugma--asosiy" id="test-saqlash-btn" style="width:100%;justify-content:center;margin-top:10px">${mavjudTest ? "O'zgarishlarni saqlash" : 'Testni saqlash'}</button>
    </div>
  `;

  document.getElementById('savol-qoshish-btn').addEventListener('click', savolBlokiQoshish);
  document.getElementById('test-saqlash-btn').addEventListener('click', testniSaqlash);

  if (mavjudTest) {
    tahrirlanayotganYaratilganVaqt = mavjudTest.yaratilgan;
    document.getElementById('test-sarlavha').value = mavjudTest.sarlavha;
    document.getElementById('test-fan').value = mavjudTest.fan;
    if (mavjudTest.vaqtDaqiqa) document.getElementById('test-vaqt').value = mavjudTest.vaqtDaqiqa;
    mavjudTest.savollar.forEach(q => {
      savolBlokiQoshish();
      const i = draftSavollar.length - 1;
      draftSavollar[i] = JSON.parse(JSON.stringify(q));
      const blok = document.getElementById('savol-bloklari').children[i];
      blok.querySelector('.qb-matn').value = q.matn;
      blok.querySelectorAll('.variant-input').forEach((inp, oi) => { inp.value = q.variantlar[oi]; });
      blok.querySelectorAll('.variant-qator').forEach((qator, oi) => { qator.classList.toggle('togri', oi === q.togri); });
    });
  } else {
    if (f.fan) document.getElementById('test-fan').value = f.fan;
    savolBlokiQoshish();
  }
});

function savolBlokiQoshish() {
  const idx = draftSavollar.length;
  draftSavollar.push({ matn: '', variantlar: ['', '', '', ''], togri: 0 });

  const blok = document.createElement('div');
  blok.className = 'savol-blok-qb';
  blok.dataset.idx = idx;
  blok.innerHTML = `
    <span class="qb-raqam">SAVOL ${idx + 1}</span>
    <button class="qb-ochirish" title="O'chirish">✕</button>
    <div class="maydon-test" style="margin-top:6px">
      <label>Savol matni</label>
      <textarea rows="2" class="qb-matn" placeholder="Savolni shu yerga yozing"></textarea>
    </div>
    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px">Javob variantlari (to'g'risini belgilang)</label>
    ${HARFLAR.map((h, i) => `
      <div class="variant-qator ${i === 0 ? 'togri' : ''}" data-oi="${i}">
        <div class="variant-harf">${h}</div>
        <input type="text" class="variant-input" placeholder="${h} varianti">
      </div>`).join('')}
  `;

  blok.querySelector('.qb-ochirish').addEventListener('click', () => {
    draftSavollar.splice(idx, 1);
    qaytaChizish();
  });
  blok.querySelector('.qb-matn').addEventListener('input', e => { draftSavollar[idx].matn = e.target.value; });
  blok.querySelectorAll('.variant-qator').forEach(qator => {
    const oi = parseInt(qator.dataset.oi);
    qator.querySelector('.variant-input').addEventListener('input', e => { draftSavollar[idx].variantlar[oi] = e.target.value; });
    qator.querySelector('.variant-harf').addEventListener('click', () => {
      draftSavollar[idx].togri = oi;
      blok.querySelectorAll('.variant-qator').forEach(q => q.classList.remove('togri'));
      qator.classList.add('togri');
    });
  });

  document.getElementById('savol-bloklari').appendChild(blok);
}

function qaytaChizish() {
  const saqlangan = draftSavollar;
  draftSavollar = [];
  document.getElementById('savol-bloklari').innerHTML = '';
  saqlangan.forEach(q => {
    savolBlokiQoshish();
    const i = draftSavollar.length - 1;
    draftSavollar[i] = q;
    const blok = document.getElementById('savol-bloklari').children[i];
    blok.querySelector('.qb-matn').value = q.matn;
    blok.querySelectorAll('.variant-input').forEach((inp, oi) => { inp.value = q.variantlar[oi]; });
    blok.querySelectorAll('.variant-qator').forEach((qator, oi) => { qator.classList.toggle('togri', oi === q.togri); });
  });
}

async function testniSaqlash() {
  const f = await joriyFoydalanuvchi();
  const sarlavha = document.getElementById('test-sarlavha').value.trim();
  const fan = document.getElementById('test-fan').value;
  const vaqtXom = document.getElementById('test-vaqt').value.trim();
  const vaqtDaqiqa = vaqtXom ? parseInt(vaqtXom, 10) : null;

  if (!sarlavha) { alert("Test nomini kiriting"); return; }
  if (draftSavollar.length === 0) { alert("Kamida bitta savol qo'shing"); return; }
  for (const q of draftSavollar) {
    if (!q.matn.trim()) { alert("Barcha savollarni to'ldiring"); return; }
    if (q.variantlar.some(v => !v.trim())) { alert("Barcha javob variantlarini to'ldiring"); return; }
  }
  if (vaqtXom && (isNaN(vaqtDaqiqa) || vaqtDaqiqa <= 0)) { alert("Vaqt chegarasi musbat son bo'lishi kerak"); return; }

  const tugma = document.getElementById('test-saqlash-btn');
  tugma.disabled = true; tugma.textContent = 'Saqlanmoqda...';
  try {
    if (tahrirlanayotganTestId) {
      await testYangilash({
        id: tahrirlanayotganTestId, sarlavha, fan, savollar: draftSavollar,
        muallifId: f.id, muallifIsm: f.ism, vaqtDaqiqa, yaratilgan: tahrirlanayotganYaratilganVaqt
      });
    } else {
      await testQoshish({ sarlavha, fan, savollar: draftSavollar, muallif: f, vaqtDaqiqa });
    }
    window.location.href = 'testlar.html';
  } catch (e) {
    alert("Xatolik yuz berdi. Qayta urinib ko'ring.");
    tugma.disabled = false; tugma.textContent = tahrirlanayotganTestId ? "O'zgarishlarni saqlash" : 'Testni saqlash';
  }
}
