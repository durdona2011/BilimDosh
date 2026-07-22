// ============ index.html — LENTA MANTIG'I ============

let joriyFan = '';
let joriyQidiruv = '';

document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  fanlarRoyxatinBirlashtirish();
  fanTanlovniToldirish();
  await yozishGaTayyorlash();
  await hammasiniYangilash();

  document.getElementById('savol-yuborish-tugma').addEventListener('click', savolYuborish);
  document.getElementById('savol-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') savolYuborish();
  });

  let qidiruvTaymer;
  document.getElementById('qidiruv-input').addEventListener('input', (e) => {
    clearTimeout(qidiruvTaymer);
    qidiruvTaymer = setTimeout(async () => {
      joriyQidiruv = e.target.value.trim().toLowerCase();
      await lentaniChizish();
    }, 250);
  });

  fanFiltrTugmalariniUlash();
});

// ---- Chap paneldagi fanlar ro'yxatini FANLAR_ROYXATI'dan yasash ----
function fanlarRoyxatinBirlashtirish() {
  const royxat = document.getElementById('fanlar-royxati');
  FANLAR_ROYXATI.forEach(fan => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#" data-fan="${escapeHtml(fan)}">${escapeHtml(fan)} <span class="son">0</span></a>`;
    royxat.appendChild(li);
  });
}
function fanFiltrTugmalariniUlash() {
  document.querySelectorAll('#fanlar-royxati a').forEach(havola => {
    havola.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('#fanlar-royxati a').forEach(h => h.classList.remove('faol-fan'));
      havola.classList.add('faol-fan');
      joriyFan = havola.dataset.fan;
      await lentaniChizish();
    });
  });
}

// ---- Tezkor yozish qismidagi fan tanlovini to'ldirish ----
function fanTanlovniToldirish() {
  const select = document.getElementById('savol-fan-tanlov');
  FANLAR_ROYXATI.forEach(fan => {
    const opt = document.createElement('option');
    opt.value = fan; opt.textContent = fan;
    select.appendChild(opt);
  });
}

async function hammasiniYangilash() {
  await fanlarniSanash();
  await namunaBlokiniChizish();
  await lentaniChizish();
}

// ---- Bo'sh bo'lganda namuna savollarni taklif qilish ----
async function namunaBlokiniChizish() {
  const box = document.getElementById('namuna-blok');
  const f = await joriyFoydalanuvchi();
  const barchaSavollar = await savollarRoyxati();
  if (!f || barchaSavollar.length > 0) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="bosh-holat" style="text-align:left;padding:16px 18px;margin-bottom:14px">
      <strong>Hali savollar yo'q.</strong> Turli fanlardan namuna savollarni bir bosishda qo'shib, platformani sinab ko'rishingiz mumkin.
      <div style="margin-top:10px">
        <button class="tugma tugma--asosiy" id="namuna-savol-btn" style="padding:8px 16px;font-size:13px">+ Namuna savollar qo'shish</button>
      </div>
    </div>`;
  document.getElementById('namuna-savol-btn').addEventListener('click', namunaSavollarQoshish);
}

async function namunaSavollarQoshish() {
  const f = await joriyFoydalanuvchi();
  const btn = document.getElementById('namuna-savol-btn');
  btn.disabled = true; btn.textContent = 'Qo\'shilmoqda...';

  const namunalar = [
    { fan: 'Matematika', matn: 'Kvadrat tenglamani diskriminant orqali qanday yechish kerak?', tavsif: "9-sinf algebra fanidan, ax²+bx+c=0 ko'rinishidagi tenglamani yechishda chalkashib qoldim. Diskriminantni qanday hisoblayman va natijani qanday talqin qilaman?" },
    { fan: 'Fizika', matn: "Nyutonning birinchi qonuni nimani anglatadi?", tavsif: "Fizika darsida bu qonunni tushuna olmadim, oddiy hayotiy misol bilan tushuntirib bersangiz mamnun bo'lardim." },
    { fan: 'Kimyo', matn: 'Kislota va asos orasidagi farq nima?', tavsif: "Ularni qanday aniqlash mumkin, indikator qog'oz qanday ishlaydi?" },
    { fan: 'Biologiya', matn: 'Fotosintez jarayoni qanday sodir bo\'ladi?', tavsif: "Bu jarayonda qaysi organik va anorganik moddalar ishtirok etishini tushuntirib bera olasizmi?" },
    { fan: 'Tarix', matn: 'Amir Temur qachon va qayerda tug\'ilgan?', tavsif: "Uning hayoti va davlat boshqaruvi haqida qisqacha ma'lumot kerak edi." },
    { fan: 'Geografiya', matn: 'Materiklar qanday hosil bo\'lgan?', tavsif: "Litosfera plitalari harakati bilan bog'liqmi? Qisqacha tushuntirib bering." },
    { fan: 'Ingliz tili', matn: 'Present Perfect va Past Simple farqini tushuntirib bera olasizmi?', tavsif: "Bu ikki zamonni doim chalkashtirib yuboraman, oddiy misollar bilan tushuntirib bersangiz mamnun bo'lardim." },
    { fan: 'Informatika', matn: 'Algoritm nima va u qanday tuziladi?', tavsif: "Dasturlashni endi o'rganayapman, algoritm tuzishning asosiy qadamlarini bilmoqchi edim." }
  ];

  for (const n of namunalar) {
    await savolQoshish({ ...n, muallif: f });
  }
  await hammasiniYangilash();
}

// ---- Yozish qismini joriy foydalanuvchiga moslash ----
async function yozishGaTayyorlash() {
  const f = await joriyFoydalanuvchi();
  const avatar = document.getElementById('yozish-avatar');
  const input = document.getElementById('savol-input');
  if (f) {
    avatar.textContent = avatarBelgisi(f.ism);
  } else {
    avatar.textContent = '?';
    input.placeholder = 'Savol yozish uchun avval tizimga kiring...';
  }
}

// ---- Fanlar bo'yicha sonlarni hisoblash ----
async function fanlarniSanash() {
  const savollar = await savollarRoyxati();
  const sonlar = {};
  savollar.forEach(s => { sonlar[s.fan] = (sonlar[s.fan] || 0) + 1; });
  document.getElementById('son-barchasi').textContent = savollar.length;

  document.querySelectorAll('#fanlar-royxati a[data-fan]').forEach(havola => {
    if (!havola.dataset.fan) return;
    const sonEl = havola.querySelector('.son');
    if (sonEl) sonEl.textContent = sonlar[havola.dataset.fan] || 0;
  });

  const barcha = await foydalanuvchilarRoyxati();
  const top = barcha
    .filter(f => (f.ball || 0) > 0)
    .sort((a, b) => (b.ball || 0) - (a.ball || 0))
    .slice(0, 3);
  const box = document.getElementById('top-yordamchilar');
  if (top.length === 0) {
    box.innerHTML = '<p style="font-size:13px;color:var(--rang-matn-yumshoq)">Hali hech kim ball to\'plamagan.</p>';
  } else {
    box.innerHTML = top.map(f => `
      <div class="top-yordamchi">
        <div class="avatar">${avatarBelgisi(f.ism)}</div>
        <div>
          <div class="top-yordamchi__ism">${escapeHtml(f.ism)}</div>
          <div class="top-yordamchi__ball">${f.ball} ball · ${escapeHtml(f.sinf)}</div>
        </div>
      </div>`).join('');
  }
}

// ---- Lentani chizish ----
async function lentaniChizish() {
  const royxat = document.getElementById('lenta-royxat');
  royxat.innerHTML = '<p class="muted" style="text-align:center;padding:20px;color:var(--rang-matn-yumshoq)">Yuklanmoqda…</p>';

  let savollar = await savollarRoyxati();
  if (joriyFan) savollar = savollar.filter(s => s.fan === joriyFan);
  if (joriyQidiruv) savollar = savollar.filter(s =>
    s.matn.toLowerCase().includes(joriyQidiruv) || (s.tavsif || '').toLowerCase().includes(joriyQidiruv)
  );

  if (savollar.length === 0) {
    royxat.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🗂️</span>
      ${joriyQidiruv ? "Qidiruvga mos savol topilmadi." : "Bu bo'limda hali savol yo'q. Birinchi bo'lib savol yozing!"}</div>`;
    return;
  }

  royxat.innerHTML = savollar.map(s => {
    const foydaliSoni = s.foydaliBerganlar.length;
    const tasdiqlanganBorMi = s.javoblar.some(j => j.tasdiqlangan);
    return `
    <article class="savol-karta" data-id="${s.id}" style="cursor:pointer">
      <div class="savol-karta__meta">
        <span class="fan-belgisi">${escapeHtml(s.fan)}</span>
        <span class="vaqt">${vaqtBelgisi(s.vaqt)}</span>
      </div>
      <h2>${escapeHtml(s.matn)}</h2>
      <p>${escapeHtml((s.tavsif || '').slice(0, 140))}${s.tavsif && s.tavsif.length > 140 ? '…' : ''}</p>
      <div class="savol-karta__statistika">
        <span><strong>${s.javoblar.length}</strong> javob</span>
        <span><strong>${foydaliSoni}</strong> foydali deb belgilandi</span>
        ${tasdiqlanganBorMi ? '<span class="tasdiqlangan">✓ Tasdiqlangan javob bor</span>' : ''}
      </div>
    </article>`;
  }).join('');

  royxat.querySelectorAll('.savol-karta').forEach(karta => {
    karta.addEventListener('click', () => {
      window.location.href = 'savol.html?id=' + karta.dataset.id;
    });
  });
}

// ---- Yangi savol yuborish ----
async function savolYuborish() {
  const f = await joriyFoydalanuvchi();
  const input = document.getElementById('savol-input');
  const matn = input.value.trim();

  if (!f) {
    window.location.href = 'kirish.html';
    return;
  }
  if (!matn) {
    input.style.borderColor = '#E0793C';
    input.placeholder = 'Iltimos, savolingizni yozing!';
    setTimeout(() => { input.style.borderColor = ''; input.placeholder = 'Savolingizni yozing...'; }, 1800);
    return;
  }

  const tugma = document.getElementById('savol-yuborish-tugma');
  tugma.disabled = true;
  const fan = document.getElementById('savol-fan-tanlov').value;
  try {
    await savolQoshish({ matn, tavsif: '', fan, muallif: f });
    await ballQoshish(f.id, 2);
    input.value = '';
    await hammasiniYangilash();
  } finally {
    tugma.disabled = false;
  }
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
