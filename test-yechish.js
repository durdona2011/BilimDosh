const HARFLAR_Y = ['A', 'B', 'C', 'D'];
let joriyTest = null;
let holat = { savolIdx: 0, javoblar: [] };
let taymerId = null;
let qolganSoniya = null;

document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  const f = await joriyFoydalanuvchi();
  const asosiy = document.getElementById('yechish-sahifa');

  const urlParams = new URLSearchParams(window.location.search);
  const testId = urlParams.get('id');
  joriyTest = testId ? await testIdBoyicha(testId) : null;

  if (!joriyTest) {
    asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🔍</span>Test topilmadi. <a href="testlar.html">Testlar ro'yxatiga</a></div>`;
    return;
  }
  if (!f) {
    asosiy.innerHTML = `<div class="bosh-holat"><span class="bosh-emoji">🔒</span>
      Testni yechish uchun tizimga kiring. <a href="kirish.html">Kirish / Ro'yxatdan o'tish</a></div>`;
    return;
  }

  holat = { savolIdx: 0, javoblar: new Array(joriyTest.savollar.length).fill(null) };

  if (joriyTest.vaqtDaqiqa) {
    qolganSoniya = joriyTest.vaqtDaqiqa * 60;
    taymerId = setInterval(() => {
      qolganSoniya--;
      taymerniYangilash();
      if (qolganSoniya <= 0) {
        clearInterval(taymerId);
        yakunlash();
      }
    }, 1000);
  }

  savolniChizish();
});

function taymerniYangilash() {
  const el = document.getElementById('taymer-korsatkich');
  if (!el) return;
  const daqiqa = Math.floor(qolganSoniya / 60);
  const soniya = qolganSoniya % 60;
  el.textContent = `⏱ ${daqiqa}:${soniya.toString().padStart(2, '0')}`;
  el.style.color = qolganSoniya <= 30 ? 'var(--rang-urgu)' : 'var(--rang-matn-yumshoq)';
}

function savolniChizish() {
  const asosiy = document.getElementById('yechish-sahifa');
  const q = joriyTest.savollar[holat.savolIdx];
  const oxirgi = holat.savolIdx === joriyTest.savollar.length - 1;

  const nuqtalar = joriyTest.savollar.map((_, i) => {
    const holati = i < holat.savolIdx ? 'otildi' : (i === holat.savolIdx ? 'joriy' : '');
    return `<div class="nuqta ${holati}"></div>`;
  }).join('');

  const variantlar = q.variantlar.map((v, i) => `
    <div class="variant-tanlov ${holat.javoblar[holat.savolIdx] === i ? 'tanlangan' : ''}" data-oi="${i}">
      <div class="variant-harf-katta">${HARFLAR_Y[i]}</div>
      <div class="variant-matn">${escapeHtml(v)}</div>
    </div>`).join('');

  asosiy.innerHTML = `
    <div class="yaratish-karta">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div class="progress-nuqtalar" style="flex:1;margin-bottom:0;margin-right:14px">${nuqtalar}</div>
        ${joriyTest.vaqtDaqiqa ? `<span id="taymer-korsatkich" style="font-family:inherit;font-weight:700;font-size:13px;color:var(--rang-matn-yumshoq);white-space:nowrap"></span>` : ''}
      </div>
      <p class="test-savol-matni" style="margin-top:14px">${escapeHtml(q.matn)}</p>
      <div id="variantlar-box">${variantlar}</div>
      <div class="test-nav">
        <a href="testlar.html" class="tugma tugma--chiziqli">Chiqish</a>
        <button class="tugma tugma--asosiy" id="keyingi-btn" ${holat.javoblar[holat.savolIdx] === null ? 'disabled' : ''}>${oxirgi ? 'Yakunlash' : 'Keyingisi'}</button>
      </div>
    </div>
  `;
  if (joriyTest.vaqtDaqiqa) taymerniYangilash();

  document.querySelectorAll('.variant-tanlov').forEach(el => {
    el.addEventListener('click', () => {
      holat.javoblar[holat.savolIdx] = parseInt(el.dataset.oi);
      savolniChizish();
    });
  });
  document.getElementById('keyingi-btn').addEventListener('click', () => {
    if (holat.savolIdx < joriyTest.savollar.length - 1) {
      holat.savolIdx++;
      savolniChizish();
    } else {
      yakunlash();
    }
  });
}

async function yakunlash() {
  if (taymerId) { clearInterval(taymerId); taymerId = null; }
  document.getElementById('yechish-sahifa').innerHTML = `<p style="text-align:center;padding:30px;color:var(--rang-matn-yumshoq)">Natija hisoblanmoqda…</p>`;

  const f = await joriyFoydalanuvchi();
  let ball = 0;
  joriyTest.savollar.forEach((q, i) => { if (holat.javoblar[i] === q.togri) ball++; });

  await natijaQoshish({ testId: joriyTest.id, foydalanuvchi: f, ball, jami: joriyTest.savollar.length });
  await ballQoshish(f.id, ball);

  const foiz = ball / joriyTest.savollar.length;
  const xabar = foiz === 1 ? "Ajoyib! Barcha savollarga to'g'ri javob berdingiz 🎉"
    : foiz >= 0.7 ? "Zo'r natija! Davom eting 💪"
    : foiz >= 0.4 ? "Yaxshi urinish, yana mashq qiling 📚"
    : "Qayta urinib ko'ring, muvaffaqiyat kutmoqda ✨";

  const natijalar = await testNatijalari(joriyTest.id);
  let jadval = '';
  if (natijalar.length === 0) {
    jadval = `<p style="font-size:13px;color:var(--rang-matn-yumshoq)">Hali reyting yo'q.</p>`;
  } else {
    jadval = `<table class="reyting-jadval">` + natijalar.slice(0, 10).map((n, i) => `
      <tr>
        <td class="jadval-orin ${i < 3 ? 'top3' : ''}">${i + 1}</td>
        <td>${escapeHtml(n.foydalanuvchiIsm)}</td>
        <td class="jadval-ball">${n.ball}/${n.jami}</td>
      </tr>`).join('') + `</table>`;
  }

  document.getElementById('yechish-sahifa').innerHTML = `
    <div class="yaratish-karta ball-hero">
      <div class="ball-son">${ball}</div>
      <div class="ball-max">/ ${joriyTest.savollar.length} to'g'ri</div>
      <p class="ball-xabar">${xabar}</p>
    </div>
    <div class="yaratish-karta">
      <h2 style="font-size:15px;margin-bottom:14px">Reyting jadvali — ${escapeHtml(joriyTest.sarlavha)}</h2>
      ${jadval}
    </div>
    <a href="testlar.html" class="tugma tugma--asosiy" style="width:100%;justify-content:center">Testlar ro'yxatiga</a>
  `;
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
