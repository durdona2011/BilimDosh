// ============ TAB ALMASHTIRISH ============
function tabOzgartir(tur) {
  document.getElementById('tab-kirish').classList.toggle('faol', tur === 'kirish');
  document.getElementById('tab-royxat').classList.toggle('faol', tur === 'royxat');
  document.getElementById('forma-kirish').classList.toggle('korinsin', tur === 'kirish');
  document.getElementById('forma-royxat').classList.toggle('korinsin', tur === 'royxat');
  document.getElementById('forma-tiklash').classList.remove('korinsin');
  document.querySelector('.tab-qator').style.display = 'flex';
}

// ============ PAROLNI TIKLASH PANELI ============
function tiklashniKorsat() {
  document.getElementById('forma-kirish').classList.remove('korinsin');
  document.getElementById('forma-royxat').classList.remove('korinsin');
  document.getElementById('forma-tiklash').classList.add('korinsin');
  document.querySelector('.tab-qator').style.display = 'none';
}

async function parolniTiklashSurash() {
  const email = document.getElementById('tiklash-email').value.trim();
  if (!email || !email.includes('@')) {
    xatoKor('tiklash-email-xato', true);
    inputXato('tiklash-email', true);
    return;
  }
  xatoKor('tiklash-email-xato', false);
  inputXato('tiklash-email', false);

  const tugma = document.querySelector('#forma-tiklash .asosiy-tugma');
  tugma.disabled = true; tugma.textContent = 'Yuborilmoqda...';
  try {
    await parolniTiklash(email);
    muvaffaqiyatKor("Havola " + email + " manziliga yuborildi. Pochta qutingizni (shu jumladan \"spam\" bo'limini) tekshiring.");
  } catch (e) {
    xatoMatn('tiklash-email-xato', xatoTarjima(e.code));
    xatoKor('tiklash-email-xato', true);
    inputXato('tiklash-email', true);
  } finally {
    tugma.disabled = false; tugma.textContent = 'Havola yuborish';
  }
}

// ============ PAROL KO'RISH / YASHIRISH ============
function parolKor(id, tugma) {
  const input = document.getElementById(id);
  if (input.type === 'password') {
    input.type = 'text';
    tugma.textContent = '🙈';
  } else {
    input.type = 'password';
    tugma.textContent = '👁';
  }
}

// ============ XATO KO'RSATISH YORDAMCHILARI ============
function xatoKor(id, korin) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('korinsin', korin);
}
function xatoMatn(id, matn) {
  const el = document.getElementById(id);
  if (el) el.textContent = matn;
}
function inputXato(id, korin) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('xato', korin);
}

// ============ O'QITUVCHI FANI MAYDONINI KO'RSATISH ============
function oqituvchiFaniniKorsat() {
  const sinf = document.getElementById('royxat-sinf').value;
  const maydon = document.getElementById('oqituvchi-fani-maydon');
  maydon.style.display = (sinf === "O'qituvchi") ? 'block' : 'none';
  if (sinf !== "O'qituvchi") {
    xatoKor('oqituvchi-fani-xato', false);
    inputXato('royxat-oqituvchi-fani', false);
  }
}

// ============ FIREBASE XATO KODLARINI O'ZBEKCHAGA TARJIMA QILISH ============
function xatoTarjima(kod) {
  const lugat = {
    'auth/invalid-email': "Email formati noto'g'ri",
    'auth/user-not-found': "Bu email bilan hisob topilmadi",
    'auth/wrong-password': "Parol noto'g'ri",
    'auth/invalid-credential': "Email yoki parol noto'g'ri",
    'auth/email-already-in-use': "Bu email allaqachon ro'yxatdan o'tgan",
    'auth/weak-password': "Parol kamida 6 ta belgi bo'lishi kerak",
    'auth/network-request-failed': "Internet aloqasini tekshiring",
    'auth/too-many-requests': "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring"
  };
  return lugat[kod] || "Xatolik yuz berdi. Qayta urinib ko'ring";
}

// ============ KIRISH TEKSHIRISH ============
async function kirishni_tekshir() {
  const email = document.getElementById('kirish-email').value.trim();
  const parol = document.getElementById('kirish-parol').value;
  let xatoBor = false;

  if (!email || !email.includes('@')) {
    xatoMatn('kirish-email-xato', "To'g'ri email kiriting");
    xatoKor('kirish-email-xato', true);
    inputXato('kirish-email', true);
    xatoBor = true;
  } else {
    xatoKor('kirish-email-xato', false);
    inputXato('kirish-email', false);
  }

  if (parol.length < 6) {
    xatoMatn('kirish-parol-xato', "Parol kamida 6 ta belgi bo'lishi kerak");
    xatoKor('kirish-parol-xato', true);
    inputXato('kirish-parol', true);
    xatoBor = true;
  } else {
    xatoKor('kirish-parol-xato', false);
    inputXato('kirish-parol', false);
  }

  if (xatoBor) return;

  const tugma = document.querySelector('#forma-kirish .asosiy-tugma');
  tugma.disabled = true; tugma.textContent = 'Tekshirilmoqda...';

  try {
    const f = await tizimgaKirish(email, parol);
    muvaffaqiyatKor('Xush kelibsiz, ' + f.ism.split(' ')[0] + '!');
  } catch (e) {
    xatoMatn('kirish-parol-xato', xatoTarjima(e.code));
    xatoKor('kirish-parol-xato', true);
    inputXato('kirish-parol', true);
  } finally {
    tugma.disabled = false; tugma.textContent = 'Kirish';
  }
}

// ============ RO'YXATDAN O'TISH TEKSHIRISH ============
async function royxatni_tekshir() {
  const ism   = document.getElementById('royxat-ism').value.trim();
  const email = document.getElementById('royxat-email').value.trim();
  const sinf  = document.getElementById('royxat-sinf').value;
  const parol = document.getElementById('royxat-parol').value;
  const oqituvchiFani = document.getElementById('royxat-oqituvchi-fani').value;
  let xatoBor = false;

  if (!ism || ism.length < 3) {
    xatoKor('royxat-ism-xato', true);
    inputXato('royxat-ism', true);
    xatoBor = true;
  } else {
    xatoKor('royxat-ism-xato', false);
    inputXato('royxat-ism', false);
  }

  if (!email || !email.includes('@')) {
    xatoMatn('royxat-email-xato', "To'g'ri email kiriting");
    xatoKor('royxat-email-xato', true);
    inputXato('royxat-email', true);
    xatoBor = true;
  } else {
    xatoKor('royxat-email-xato', false);
    inputXato('royxat-email', false);
  }

  if (!sinf) {
    xatoKor('royxat-sinf-xato', true);
    inputXato('royxat-sinf', true);
    xatoBor = true;
  } else {
    xatoKor('royxat-sinf-xato', false);
    inputXato('royxat-sinf', false);
  }

  if (sinf === "O'qituvchi" && !oqituvchiFani) {
    xatoKor('oqituvchi-fani-xato', true);
    inputXato('royxat-oqituvchi-fani', true);
    xatoBor = true;
  } else {
    xatoKor('oqituvchi-fani-xato', false);
    inputXato('royxat-oqituvchi-fani', false);
  }

  if (parol.length < 6) {
    xatoKor('royxat-parol-xato', true);
    inputXato('royxat-parol', true);
    xatoBor = true;
  } else {
    xatoKor('royxat-parol-xato', false);
    inputXato('royxat-parol', false);
  }

  if (xatoBor) return;

  const tugma = document.querySelector('#forma-royxat .asosiy-tugma');
  tugma.disabled = true; tugma.textContent = 'Hisob yaratilmoqda...';

  try {
    await royxatdanOtish({ ism, email, parol, sinf, fan: sinf === "O'qituvchi" ? oqituvchiFani : null });
    muvaffaqiyatKor('Xush kelibsiz, ' + ism.split(' ')[0] + "! Hisobingiz yaratildi.");
  } catch (e) {
    xatoMatn('royxat-email-xato', xatoTarjima(e.code));
    xatoKor('royxat-email-xato', true);
    inputXato('royxat-email', true);
  } finally {
    tugma.disabled = false; tugma.textContent = "Hisob yaratish";
  }
}

// ============ MUVAFFAQIYAT PANELINI KO'RSATISH ============
function muvaffaqiyatKor(matn) {
  document.getElementById('forma-kirish').classList.remove('korinsin');
  document.getElementById('forma-royxat').classList.remove('korinsin');
  document.querySelector('.tab-qator').style.display = 'none';
  document.getElementById('muvaffaqiyat-matn').textContent = matn;
  document.getElementById('muvaffaqiyat').classList.add('korinsin');
}

// ============ ENTER TUGMASI BILAN YUBORISH ============
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  if (document.getElementById('forma-kirish').classList.contains('korinsin')) {
    kirishni_tekshir();
  } else if (document.getElementById('forma-royxat').classList.contains('korinsin')) {
    royxatni_tekshir();
  }
});

// ============ AGAR ALLAQACHON KIRGAN BO'LSA ============
document.addEventListener('DOMContentLoaded', async () => {
  const f = await joriyFoydalanuvchi();
  if (f) window.location.href = 'index.html';
});
