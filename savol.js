// ============ savol.html — SAVOL SAHIFASI MANTIG'I ============

let joriySavolId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();

  const urlParams = new URLSearchParams(window.location.search);
  joriySavolId = urlParams.get('id');

  const s = joriySavolId ? await savolIdBoyicha(joriySavolId) : null;
  if (!s) {
    document.querySelector('.savol-sahifa').innerHTML =
      `<div class="bosh-holat"><span class="bosh-emoji">🔍</span>
       Savol topilmadi. <a href="index.html">Lentaga qaytish</a></div>`;
    return;
  }

  await savolniChizish();
  await javobFormasiniTayyorlash();

  document.getElementById('javob-matn').addEventListener('input', function () {
    const uzunlik = this.value.length;
    document.getElementById('belgi-son').textContent = uzunlik + ' / 1000';
    if (uzunlik > 1000) {
      this.value = this.value.slice(0, 1000);
      document.getElementById('belgi-son').textContent = '1000 / 1000';
    }
  });
  document.getElementById('javob-matn').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      javobYuborish();
    }
  });
});

// ---- Savol kartasini chizish ----
async function savolniChizish() {
  const s = await savolIdBoyicha(joriySavolId);
  const f = await joriyFoydalanuvchi();

  document.getElementById('savol-fan').textContent = s.fan;
  document.getElementById('savol-vaqt').textContent = vaqtBelgisi(s.vaqt);
  document.getElementById('savol-sarlavha').textContent = s.matn;
  document.getElementById('savol-matn').textContent = s.tavsif || '';
  document.getElementById('savol-avatar').textContent = avatarBelgisi(s.muallifIsm);
  document.getElementById('savol-muallif-ism').textContent = s.muallifIsm;
  document.getElementById('savol-muallif-sinf').textContent = s.muallifSinf;
  document.title = 'Bilimdosh — ' + s.matn.slice(0, 40);

  const foydaliBtn = document.getElementById('foydali-btn');
  const foydaliSon = document.getElementById('foydali-son');
  foydaliSon.textContent = s.foydaliBerganlar.length;
  foydaliBtn.classList.toggle('faol', !!(f && s.foydaliBerganlar.includes(f.id)));

  document.getElementById('javob-son').textContent = s.javoblar.length;
  const amallar = document.getElementById('savol-amallar');
  if (f && s.muallifId === f.id) {
    amallar.innerHTML = `
      <button class="tugma tugma--chiziqli" id="savol-tahrir-btn" style="padding:6px 14px;font-size:12.5px">✎ Tahrirlash</button>
      <button class="tugma tugma--chiziqli" id="savol-ochir-btn" style="padding:6px 14px;font-size:12.5px;color:var(--rang-urgu);margin-left:8px">🗑 O'chirish</button>
    `;
    document.getElementById('savol-tahrir-btn').addEventListener('click', savolniTahrirlashBoshlash);
    document.getElementById('savol-ochir-btn').addEventListener('click', savolniOchirish);
  } else {
    amallar.innerHTML = '';
  }
  await javoblarniChizish();
}

// ---- Savolni tahrirlash rejimi ----
async function savolniTahrirlashBoshlash() {
  const s = await savolIdBoyicha(joriySavolId);
  const sarlavhaEl = document.getElementById('savol-sarlavha');
  const matnEl = document.getElementById('savol-matn');
  sarlavhaEl.innerHTML = `<textarea id="tahrir-sarlavha" rows="2" style="width:100%;font-family:inherit;font-size:20px;font-weight:700;padding:8px;border:1px solid var(--rang-chegara);border-radius:8px">${escapeHtml(s.matn)}</textarea>`;
  matnEl.innerHTML = `<textarea id="tahrir-matn" rows="4" style="width:100%;font-family:inherit;font-size:14px;padding:8px;border:1px solid var(--rang-chegara);border-radius:8px;margin-top:8px">${escapeHtml(s.tavsif || '')}</textarea>
    <div style="margin-top:8px">
      <button class="tugma tugma--asosiy" id="tahrir-saqla-btn" style="padding:8px 16px;font-size:13px">Saqlash</button>
      <button class="tugma tugma--chiziqli" id="tahrir-bekor-btn" style="padding:8px 16px;font-size:13px;margin-left:8px">Bekor qilish</button>
    </div>`;
  document.getElementById('tahrir-saqla-btn').addEventListener('click', async () => {
    const yangiSarlavha = document.getElementById('tahrir-sarlavha').value.trim();
    const yangiMatn = document.getElementById('tahrir-matn').value.trim();
    if (!yangiSarlavha) return;
    s.matn = yangiSarlavha;
    s.tavsif = yangiMatn;
    await savolYangilash(s);
    await savolniChizish();
  });
  document.getElementById('tahrir-bekor-btn').addEventListener('click', savolniChizish);
}

// ---- Savolni o'chirish ----
async function savolniOchirish() {
  if (!confirm("Savolni butunlay o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.")) return;
  await savolOchirish(joriySavolId);
  window.location.href = 'index.html';
}

// ---- "Foydali" tugmasi ----
async function foydaliToggle() {
  const f = await joriyFoydalanuvchi();
  if (!f) { window.location.href = 'kirish.html'; return; }
  const s = await savolIdBoyicha(joriySavolId);
  const idx = s.foydaliBerganlar.indexOf(f.id);
  if (idx > -1) {
    s.foydaliBerganlar.splice(idx, 1);
  } else {
    s.foydaliBerganlar.push(f.id);
    if (s.muallifId !== f.id) await ballQoshish(s.muallifId, 1);
  }
  await savolYangilash(s);
  await savolniChizish();
}

// ---- Javoblarni chizish ----
async function javoblarniChizish() {
  const s = await savolIdBoyicha(joriySavolId);
  const f = await joriyFoydalanuvchi();
  const royxat = document.getElementById('javoblar-royxat');

  if (s.javoblar.length === 0) {
    royxat.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">💬</span>Hali javob yo'q — birinchi bo'lib yordam bering!</div>`;
    return;
  }

  const tartiblangan = [...s.javoblar].sort((a, b) => {
    if (a.tasdiqlangan !== b.tasdiqlangan) return a.tasdiqlangan ? -1 : 1;
    return b.ovozBerganlar.length - a.ovozBerganlar.length;
  });

  const egasimi = f && s.muallifId === f.id;

  royxat.innerHTML = tartiblangan.map(j => {
    const javobEgasimi = f && j.muallifId === f.id;
    return `
    <div class="javob-karta ${j.tasdiqlangan ? 'tasdiqlangan-javob' : ''}" data-jid="${j.id}">
      <div class="javob-ustun">
        <button class="ovoz-tugma ${f && j.ovozBerganlar.includes(f.id) ? 'faol' : ''}" data-jid="${j.id}">▲</button>
        <span class="ovoz-son">${j.ovozBerganlar.length}</span>
        ${j.tasdiqlangan ? '<div class="tasdiqlangan-belgi" title="Tasdiqlangan javob">✓</div>' : ''}
      </div>
      <div class="javob-mazmun" data-jbody="${j.id}">
        <p>${escapeHtml(j.matn).replace(/\n/g, '<br>')}</p>
        <div class="javob-alt">
          <div class="avatar kichik">${avatarBelgisi(j.muallifIsm)}</div>
          <span class="muallif-ism">${escapeHtml(j.muallifIsm)}</span>
          <span class="muallif-sinf">${escapeHtml(j.muallifSinf)}</span>
          <span class="vaqt">${vaqtBelgisi(j.vaqt)}</span>
          ${egasimi ? `<button class="foydali-tugma tasdiqlash-tugma" data-jid="${j.id}" style="margin-left:${javobEgasimi ? '0' : 'auto'}">${j.tasdiqlangan ? 'Bekor qilish' : '✓ Tasdiqlash'}</button>` : ''}
          ${javobEgasimi ? `
            <button class="foydali-tugma javob-tahrir-btn" data-jid="${j.id}" style="margin-left:${egasimi ? '8px' : 'auto'}">✎</button>
            <button class="foydali-tugma javob-ochir-btn" data-jid="${j.id}" style="color:var(--rang-urgu)">🗑</button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
  }).join('');

  royxat.querySelectorAll('.ovoz-tugma').forEach(btn => {
    btn.addEventListener('click', () => ovozBer(btn.dataset.jid));
  });
  royxat.querySelectorAll('.tasdiqlash-tugma').forEach(btn => {
    btn.addEventListener('click', () => tasdiqlashToggle(btn.dataset.jid));
  });
  royxat.querySelectorAll('.javob-tahrir-btn').forEach(btn => {
    btn.addEventListener('click', () => javobniTahrirlashBoshlash(btn.dataset.jid));
  });
  royxat.querySelectorAll('.javob-ochir-btn').forEach(btn => {
    btn.addEventListener('click', () => javobniOchirish(btn.dataset.jid));
  });
}

// ---- Javobni tahrirlash ----
async function javobniTahrirlashBoshlash(javobId) {
  const s = await savolIdBoyicha(joriySavolId);
  const j = s.javoblar.find(x => x.id === javobId);
  if (!j) return;
  const body = document.querySelector(`[data-jbody="${javobId}"]`);
  body.innerHTML = `
    <textarea id="jtahrir-${javobId}" rows="4" style="width:100%;font-family:inherit;font-size:14px;padding:8px;border:1px solid var(--rang-chegara);border-radius:8px">${escapeHtml(j.matn)}</textarea>
    <div style="margin-top:8px">
      <button class="tugma tugma--asosiy" id="jtahrir-saqla-${javobId}" style="padding:7px 14px;font-size:12.5px">Saqlash</button>
      <button class="tugma tugma--chiziqli" id="jtahrir-bekor-${javobId}" style="padding:7px 14px;font-size:12.5px;margin-left:8px">Bekor qilish</button>
    </div>`;
  document.getElementById(`jtahrir-saqla-${javobId}`).addEventListener('click', async () => {
    const yangiMatn = document.getElementById(`jtahrir-${javobId}`).value.trim();
    if (yangiMatn.length < 10) return;
    j.matn = yangiMatn;
    await savolYangilash(s);
    await javoblarniChizish();
  });
  document.getElementById(`jtahrir-bekor-${javobId}`).addEventListener('click', javoblarniChizish);
}

// ---- Javobni o'chirish ----
async function javobniOchirish(javobId) {
  if (!confirm("Javobni o'chirmoqchimisiz?")) return;
  const s = await savolIdBoyicha(joriySavolId);
  s.javoblar = s.javoblar.filter(j => j.id !== javobId);
  await savolYangilash(s);
  document.getElementById('javob-son').textContent = s.javoblar.length;
  await javoblarniChizish();
}

// ---- Ovoz berish (bitta foydalanuvchi — bitta ovoz) ----
async function ovozBer(javobId) {
  const f = await joriyFoydalanuvchi();
  if (!f) { window.location.href = 'kirish.html'; return; }
  const s = await savolIdBoyicha(joriySavolId);
  const j = s.javoblar.find(x => x.id === javobId);
  if (!j) return;
  const idx = j.ovozBerganlar.indexOf(f.id);
  if (idx > -1) {
    j.ovozBerganlar.splice(idx, 1);
  } else {
    j.ovozBerganlar.push(f.id);
    if (j.muallifId !== f.id) await ballQoshish(j.muallifId, 1);
  }
  await savolYangilash(s);
  await javoblarniChizish();
}

// ---- Javobni tasdiqlangan deb belgilash (faqat savol egasi) ----
async function tasdiqlashToggle(javobId) {
  const f = await joriyFoydalanuvchi();
  const s = await savolIdBoyicha(joriySavolId);
  if (!f || s.muallifId !== f.id) return;
  const j = s.javoblar.find(x => x.id === javobId);
  if (!j) return;
  const yoqildi = !j.tasdiqlangan;
  j.tasdiqlangan = yoqildi;
  await savolYangilash(s);
  if (yoqildi) await ballQoshish(j.muallifId, 10);
  document.getElementById('javob-son').textContent = s.javoblar.length;
  await javoblarniChizish();
}

// ---- Javob yozish formasini tizimga kirganlikka moslash ----
async function javobFormasiniTayyorlash() {
  const f = await joriyFoydalanuvchi();
  const blok = document.getElementById('javob-yozish-blok');
  if (!f) {
    blok.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🔒</span>
      Javob yozish uchun tizimga kiring. <a href="kirish.html">Kirish / Ro'yxatdan o'tish</a></div>`;
    return;
  }
  document.getElementById('javob-yozuvchi-avatar').textContent = avatarBelgisi(f.ism);
}

// ---- Javob yuborish ----
async function javobYuborish() {
  const f = await joriyFoydalanuvchi();
  if (!f) { window.location.href = 'kirish.html'; return; }

  const javobMatn = document.getElementById('javob-matn');
  const matn = javobMatn.value.trim();
  const xato = document.getElementById('javob-xato');

  if (matn.length < 10) {
    xato.classList.add('korinsin');
    javobMatn.classList.add('xato');
    return;
  }
  xato.classList.remove('korinsin');
  javobMatn.classList.remove('xato');

  await javobQoshish(joriySavolId, { matn, muallif: f });
  await ballQoshish(f.id, 3);

  javobMatn.value = '';
  document.getElementById('belgi-son').textContent = '0 / 1000';
  await savolniChizish();

  const royxat = document.getElementById('javoblar-royxat');
  royxat.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
