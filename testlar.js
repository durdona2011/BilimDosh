document.addEventListener('DOMContentLoaded', async () => {
  await headerYangilash();
  const urlParams = new URLSearchParams(window.location.search);
  const natijaTestId = urlParams.get('natija');
  if (natijaTestId) {
    await natijalarniChizish(natijaTestId);
  } else {
    await royxatniChizish();
  }
});

let joriyTestQidiruv = '';

async function royxatniChizish() {
  const asosiy = document.getElementById('testlar-sahifa');
  asosiy.innerHTML = `<p style="text-align:center;padding:30px;color:var(--rang-matn-yumshoq)">Yuklanmoqda…</p>`;

  const f = await joriyFoydalanuvchi();
  let testlar = await testlarRoyxati();
  if (joriyTestQidiruv) {
    testlar = testlar.filter(t => t.sarlavha.toLowerCase().includes(joriyTestQidiruv) || t.fan.toLowerCase().includes(joriyTestQidiruv));
  }

  let html = `
    <div class="testlar-sarlavha-qator">
      <h1>Testlar</h1>
      ${oqituvchimi(f) ? `<a href="test-yaratish.html" class="tugma tugma--asosiy">+ Yangi test</a>` : ''}
    </div>
    <input type="text" id="test-qidiruv-input" class="qidiruv-maydon" placeholder="🔍 Testlarni qidirish..." value="${escapeHtml(joriyTestQidiruv)}">
  `;

  if (testlar.length === 0) {
    html += joriyTestQidiruv
      ? `<div class="bosh-holat"><span class="bosh-emoji">🔍</span>Qidiruvga mos test topilmadi.</div>`
      : `<div class="bosh-holat"><span class="bosh-emoji">📝</span>Hozircha testlar yo'q.
      ${oqituvchimi(f)
        ? `Birinchi testni siz yarating, yoki turli fanlardan namuna testlarni bir bosishda qo'shing.
           <div style="margin-top:10px"><button class="tugma tugma--asosiy" id="namuna-test-btn" style="padding:8px 16px;font-size:13px">+ Namuna testlar qo'shish</button></div>`
        : "O'qituvchi test yaratganda shu yerda ko'rinadi."}</div>`;
  } else {
    for (const t of testlar) {
      const natijalar = await testNatijalari(t.id);
      const egasimi = f && t.muallifId === f.id;
      html += `
        <div class="test-karta">
          <div>
            <div class="test-karta__sarlavha">${escapeHtml(t.sarlavha)}</div>
            <div class="test-karta__meta">${t.savollar.length} ta savol · ${escapeHtml(t.fan)} · ${escapeHtml(t.muallifIsm)} · ${natijalar.length} kishi yechdi</div>
          </div>
          <div style="display:flex;gap:8px;flex-shrink:0">
            ${egasimi ? `<a href="test-yaratish.html?id=${t.id}" class="tugma tugma--chiziqli">Tahrirlash</a>` : ''}
            ${egasimi ? `<a href="testlar.html?natija=${t.id}" class="tugma tugma--chiziqli">Natijalar</a>` : ''}
            ${egasimi ? `<button class="tugma tugma--chiziqli test-ochir-btn" data-tid="${t.id}" style="color:var(--rang-urgu)">O'chirish</button>` : ''}
            <a href="test-yechish.html?id=${t.id}" class="tugma tugma--asosiy">Boshlash</a>
          </div>
        </div>`;
    }
  }

  asosiy.innerHTML = html;
  asosiy.querySelectorAll('.test-ochir-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm("Testni butunlay o'chirmoqchimisiz? Barcha natijalar ham o'chadi.")) return;
      await testOchirish(btn.dataset.tid);
      await royxatniChizish();
    });
  });
  const namunaBtn = document.getElementById('namuna-test-btn');
  if (namunaBtn) namunaBtn.addEventListener('click', () => namunaTestlarQoshish(f));

  let qidiruvTaymer;
  const qidiruvInput = document.getElementById('test-qidiruv-input');
  qidiruvInput.addEventListener('input', (e) => {
    clearTimeout(qidiruvTaymer);
    const qiymat = e.target.value;
    qidiruvTaymer = setTimeout(async () => {
      joriyTestQidiruv = qiymat.trim().toLowerCase();
      await royxatniChizish();
      document.getElementById('test-qidiruv-input').focus();
    }, 250);
  });
}

// ---- Namuna testlarni bir bosishda qo'shish ----
async function namunaTestlarQoshish(f) {
  const btn = document.getElementById('namuna-test-btn');
  btn.disabled = true; btn.textContent = 'Qo\'shilmoqda...';

  const namunalar = [
    {
      sarlavha: 'Matematika — Asosiy amallar', fan: 'Matematika', vaqtDaqiqa: 5,
      savollar: [
        { matn: '7 × 8 nechaga teng?', variantlar: ['54', '56', '64', '48'], togri: 1 },
        { matn: "(12 + 18) ÷ 5 nechaga teng?", variantlar: ['5', '6', '7', '8'], togri: 1 },
        { matn: "Kvadratning yuzi, tomoni 6 sm bo'lsa, necha sm²?", variantlar: ['24', '30', '36', '42'], togri: 2 }
      ]
    },
    {
      sarlavha: 'Fizika — Asosiy tushunchalar', fan: 'Fizika', vaqtDaqiqa: 5,
      savollar: [
        { matn: 'Suvning qaynash harorati (normal bosimda) necha daraja?', variantlar: ['90°C', '100°C', '110°C', '80°C'], togri: 1 },
        { matn: 'Kuchning SI tizimidagi birligi qanday nomlanadi?', variantlar: ['Vatt', 'Joul', 'Nyuton', 'Paskal'], togri: 2 },
        { matn: 'Tezlik qanday hisoblanadi?', variantlar: ["Masofa ÷ vaqt", "Vaqt ÷ masofa", "Masofa × vaqt", "Massa ÷ hajm"], togri: 0 }
      ]
    },
    {
      sarlavha: 'Biologiya — Hujayra va organizm', fan: 'Biologiya', vaqtDaqiqa: 5,
      savollar: [
        { matn: "Odam yuragi necha kameradan iborat?", variantlar: ['2', '3', '4', '5'], togri: 2 },
        { matn: 'Fotosintez jarayoni o\'simlik hujayrasining qaysi qismida sodir bo\'ladi?', variantlar: ['Yadroda', 'Xloroplastda', 'Mitoxondriyada', 'Vakuolada'], togri: 1 },
        { matn: 'DNK asosan nima uchun javobgar?', variantlar: ["Energiya ishlab chiqarish", "Irsiy ma'lumotni saqlash", "Oziqani hazm qilish", "Harakatlanish"], togri: 1 }
      ]
    },
    {
      sarlavha: "Tarix — O'zbekiston tarixi", fan: 'Tarix', vaqtDaqiqa: 5,
      savollar: [
        { matn: "O'zbekiston mustaqilligi qaysi yili e'lon qilingan?", variantlar: ['1989', '1990', '1991', '1992'], togri: 2 },
        { matn: 'Amir Temur qaysi shaharni o\'z davlatiga poytaxt qilgan?', variantlar: ['Buxoro', 'Xiva', 'Samarqand', 'Termiz'], togri: 2 },
        { matn: '"Alpomish" qanday asar hisoblanadi?', variantlar: ['Roman', 'Xalq dostoni', "She'riy to'plam", 'Pyesa'], togri: 1 }
      ]
    },
    {
      sarlavha: 'Geografiya — Umumiy bilim', fan: 'Geografiya', vaqtDaqiqa: 5,
      savollar: [
        { matn: "O'zbekistonning poytaxti qaysi shahar?", variantlar: ['Samarqand', 'Buxoro', 'Toshkent', 'Andijon'], togri: 2 },
        { matn: 'Sahroi Kabir qaysi qit\'ada joylashgan?', variantlar: ['Osiyo', 'Afrika', 'Avstraliya', 'Janubiy Amerika'], togri: 1 },
        { matn: "Yer sharida odatda nechta materik ajratiladi?", variantlar: ['4', '5', '6', '7'], togri: 2 }
      ]
    },
    {
      sarlavha: 'Ingliz tili — Grammatika asoslari', fan: 'Ingliz tili', vaqtDaqiqa: 5,
      savollar: [
        { matn: '"Cat" so\'zining o\'zbekcha tarjimasi?', variantlar: ['It', 'Mushuk', 'Sichqon', "Qush"], togri: 1 },
        { matn: 'To\'g\'ri variantni tanlang: "I ___ a student."', variantlar: ['is', 'are', 'am', 'be'], togri: 2 },
        { matn: '"Book" so\'zining ko\'plik shakli?', variantlar: ['Bookes', 'Books', 'Bookies', 'Book'], togri: 1 }
      ]
    }
  ];

  for (const n of namunalar) {
    await testQoshish({ ...n, muallif: f });
  }
  await royxatniChizish();
}

async function natijalarniChizish(testId) {
  const f = await joriyFoydalanuvchi();
  const t = await testIdBoyicha(testId);
  const asosiy = document.getElementById('testlar-sahifa');

  if (!t || !f || t.muallifId !== f.id) {
    window.location.href = 'testlar.html';
    return;
  }

  const natijalar = await testNatijalari(testId);
  let jadval = '';
  if (natijalar.length === 0) {
    jadval = `<div class="bosh-holat"><span class="bosh-emoji">📊</span>Hali hech kim yechmagan.</div>`;
  } else {
    jadval = `<table class="reyting-jadval">` + natijalar.map((n, i) => `
      <tr>
        <td class="jadval-orin ${i < 3 ? 'top3' : ''}">${i + 1}</td>
        <td>${escapeHtml(n.foydalanuvchiIsm)}</td>
        <td class="jadval-ball">${n.ball}/${n.jami}</td>
      </tr>`).join('') + `</table>`;
  }

  asosiy.innerHTML = `
    <div class="testlar-sarlavha-qator">
      <h1>${escapeHtml(t.sarlavha)} — natijalar</h1>
    </div>
    <div class="yaratish-karta">${jadval}</div>
    <a href="testlar.html" class="tugma tugma--chiziqli" style="align-self:flex-start">← Testlar ro'yxatiga</a>
  `;
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}
