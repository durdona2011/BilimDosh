document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  await chizish();
});

async function chizish() {
  const f = await joriyFoydalanuvchi();
  const asosiy = document.getElementById('profil-sahifa');

  if (!f) {
    asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🔒</span>
      Profilni ko'rish uchun tizimga kiring. <a href="kirish.html">Kirish / Ro'yxatdan o'tish</a></div>`;
    return;
  }

  asosiy.innerHTML = `<p style="text-align:center;padding:30px;color:var(--rang-matn-yumshoq)">Yuklanmoqda…</p>`;

  const [barchaSavollar, barchaNatijalar, barchaTestlar] = await Promise.all([
    savollarRoyxati(), testlarNatijalariBarchasi(f.id), oqituvchimi(f) ? testlarRoyxati() : Promise.resolve([])
  ]);

  const mening = barchaSavollar.filter(s => s.muallifId === f.id);
  const natijalar = barchaNatijalar.sort((a, b) => b.vaqt - a.vaqt);
  const testlarim = oqituvchimi(f) ? barchaTestlar.filter(t => t.muallifId === f.id) : [];

  const testlarXaritasi = {};
  if (natijalar.length > 0) {
    const barchaTestlarKesh = testlarim.length ? testlarim : await testlarRoyxati();
    barchaTestlarKesh.forEach(t => { testlarXaritasi[t.id] = t; });
  }

  asosiy.innerHTML = `
    <div class="profil-karta">
      <div class="profil-avatar">${avatarBelgisi(f.ism)}</div>
      <div>
        <div class="profil-ism">${escapeHtml(f.ism)}</div>
        <div class="profil-meta">${escapeHtml(f.sinf)}${f.fan ? ' · ' + escapeHtml(f.fan) + ' fani' : ''} · ${escapeHtml(f.email)}</div>
      </div>
      <div class="profil-ball">
        <span class="son">${f.ball || 0}</span>
        <span class="label">Ball</span>
      </div>
    </div>

    <div class="profil-bolim" id="tahrirlash-bolim">
      <h2>Profilni tahrirlash</h2>
      <div class="maydon-test">
        <label>Ism va familiya</label>
        <input type="text" id="tahrir-ism" value="${escapeHtml(f.ism)}">
      </div>
      <div class="maydon-test">
        <label>Yangi parol (o'zgartirmoqchi bo'lmasangiz bo'sh qoldiring)</label>
        <input type="password" id="tahrir-parol" placeholder="Kamida 6 ta belgi">
      </div>
      <p class="yordamchi-matn" id="tahrir-xabar" style="font-size:12.5px;margin-bottom:8px"></p>
      <button class="tugma tugma--asosiy" id="tahrir-saqlash-btn">Saqlash</button>
    </div>

    <div class="profil-bolim">
      <h2>Mening savollarim (${mening.length})</h2>
      ${mening.length === 0
        ? `<p style="font-size:13px;color:var(--rang-matn-yumshoq)">Hali savol yozmagansiz.</p>`
        : mening.map(s => `
          <div class="profil-royxat-band">
            <a href="savol.html?id=${s.id}">${escapeHtml(s.matn)}</a>
            <span class="yordamchi-matn">${s.javoblar.length} javob · ${vaqtBelgisi(s.vaqt)}</span>
          </div>`).join('')}
    </div>

    <div class="profil-bolim">
      <h2>Mening test natijalarim (${natijalar.length})</h2>
      ${natijalar.length === 0
        ? `<p style="font-size:13px;color:var(--rang-matn-yumshoq)">Hali test yechmagansiz. <a href="testlar.html">Testlarni ko'rish</a></p>`
        : natijalar.map(n => {
            const t = testlarXaritasi[n.testId];
            return `<div class="profil-royxat-band">
              <a href="${t ? 'test-yechish.html?id=' + t.id : '#'}">${t ? escapeHtml(t.sarlavha) : "O'chirilgan test"}</a>
              <span class="yordamchi-matn">${n.ball}/${n.jami} to'g'ri · ${vaqtBelgisi(n.vaqt)}</span>
            </div>`;
          }).join('')}
    </div>

    ${oqituvchimi(f) ? `
    <div class="profil-bolim">
      <h2>Mening testlarim (${testlarim.length})</h2>
      ${testlarim.length === 0
        ? `<p style="font-size:13px;color:var(--rang-matn-yumshoq)">Hali test yaratmagansiz. <a href="test-yaratish.html">Yangi test yaratish</a></p>`
        : testlarim.map(t => `
          <div class="profil-royxat-band">
            <a href="testlar.html?natija=${t.id}">${escapeHtml(t.sarlavha)}</a>
            <span class="yordamchi-matn">${t.savollar.length} savol</span>
          </div>`).join('')}
    </div>` : ''}

    <button class="chiqish-tugma-katta" id="chiqish-katta">Tizimdan chiqish</button>
  `;

  document.getElementById('chiqish-katta').addEventListener('click', async () => {
    await chiqish();
    window.location.href = 'index.html';
  });

  document.getElementById('tahrir-saqlash-btn').addEventListener('click', async () => {
    const yangiIsm = document.getElementById('tahrir-ism').value.trim();
    const yangiParol = document.getElementById('tahrir-parol').value;
    const xabar = document.getElementById('tahrir-xabar');
    const tugma = document.getElementById('tahrir-saqlash-btn');

    if (!yangiIsm || yangiIsm.length < 3) {
      xabar.style.color = 'var(--rang-urgu)';
      xabar.textContent = "Ism kamida 3 ta belgi bo'lishi kerak";
      return;
    }
    if (yangiParol && yangiParol.length < 6) {
      xabar.style.color = 'var(--rang-urgu)';
      xabar.textContent = "Yangi parol kamida 6 ta belgi bo'lishi kerak";
      return;
    }

    tugma.disabled = true; tugma.textContent = 'Saqlanmoqda...';
    xabar.textContent = '';
    try {
      if (yangiIsm !== f.ism) await profilIsminiYangilash(f.id, yangiIsm);
      if (yangiParol) await profilParoliniYangilash(yangiParol);
      xabar.style.color = 'var(--rang-muvaffaqiyat)';
      xabar.textContent = "Saqlandi ✓";
      document.getElementById('tahrir-parol').value = '';
      await chizish();
    } catch (e) {
      xabar.style.color = 'var(--rang-urgu)';
      if (e.code === 'auth/requires-recent-login') {
        xabar.textContent = "Xavfsizlik uchun parolni o'zgartirishdan oldin qayta tizimga kiring (chiqib, qayta kiring).";
      } else {
        xabar.textContent = "Xatolik yuz berdi. Qayta urinib ko'ring.";
      }
    } finally {
      tugma.disabled = false; tugma.textContent = 'Saqlash';
    }
  });
}

// Foydalanuvchining barcha test natijalarini (turli testlar bo'yicha) olish
async function testlarNatijalariBarchasi(foydalanuvchiId) {
  const snap = await db.collection('natijalar').where('foydalanuvchiId', '==', foydalanuvchiId).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
