// ============================================================
// BILIMDOSH — MA'LUMOTLAR QATLAMI (Firebase asosida)
// Barcha sahifalar shu faylni ulaydi. Firebase orqali barcha
// foydalanuvchilar BIR XIL, umumiy ma'lumotni ko'radi.
//
// MUHIM: bu fayl ishlashi uchun firebase-config.js faylida
// o'zingizning Firebase loyihangiz kalitlari to'ldirilgan bo'lishi
// va HTML fayllarida Firebase SDK skriptlari ulangan bo'lishi kerak
// (bular allaqachon qo'shilgan — SETUP.md faylini o'qing).
// ============================================================

firebase.initializeApp(firebaseConfig);
const authXizmati = firebase.auth();
const db = firebase.firestore();

function yangiId() { return db.collection('_').doc().id; }

// Maktab fanlari ro'yxati — barcha sahifalarda shu ro'yxatdan foydalaniladi
const FANLAR_ROYXATI = [
  'Ona tili va adabiyot', 'Matematika', 'Fizika', 'Kimyo', 'Biologiya', 'Tarix',
  'Geografiya', 'Ingliz tili', 'Rus tili', 'Informatika', 'Chizmachilik',
  'Musiqa', "Tasviriy san'at", 'Jismoniy tarbiya', 'Texnologiya', 'Huquq'
];
function avatarBelgisi(ism) {
  if (!ism) return '?';
  return ism.split(' ').map(s => s[0]).join('').toUpperCase().slice(0, 2);
}
function vaqtBelgisi(ts) {
  const farq = Date.now() - ts;
  const daqiqa = Math.floor(farq / 60000);
  if (daqiqa < 1) return 'hozirgina';
  if (daqiqa < 60) return daqiqa + ' daqiqa oldin';
  const soat = Math.floor(daqiqa / 60);
  if (soat < 24) return soat + ' soat oldin';
  const kun = Math.floor(soat / 24);
  if (kun < 30) return kun + ' kun oldin';
  return new Date(ts).toLocaleDateString('uz-UZ');
}
function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

// ============ JORIY FOYDALANUVCHINI KUTISH / KESHLASH ============
// Firebase autentifikatsiya holati sahifa yuklanganda darhol emas,
// bir zumdan keyin aniqlanadi. Shu sabab boshqa funksiyalar
// "await joriyFoydalanuvchi()" orqali shu holatni kutib turadi.
let _joriyF;
let _joriyHalRes;
let _joriyKutish = new Promise(res => { _joriyHalRes = res; });
let _joriyOzgarish = [];

authXizmati.onAuthStateChanged(async (user) => {
  if (!user) {
    _joriyF = null;
  } else {
    _joriyF = await foydalanuvchiIdBoyicha(user.uid);
  }
  if (_joriyHalRes) { _joriyHalRes(_joriyF); _joriyHalRes = null; }
  _joriyOzgarish.forEach(fn => fn(_joriyF));
});

async function joriyFoydalanuvchi() {
  if (_joriyF !== undefined) return _joriyF;
  return _joriyKutish;
}
// Sahifa componentlari kirish/chiqish sodir bo'lganda qayta chizishi uchun
function joriyOzgarsaChaqir(fn) { _joriyOzgarish.push(fn); }

// ============ FOYDALANUVCHILAR ============
async function foydalanuvchiIdBoyicha(uid) {
  const doc = await db.collection('foydalanuvchilar').doc(uid).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}
async function foydalanuvchilarRoyxati() {
  const snap = await db.collection('foydalanuvchilar').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
function oqituvchimi(f) { return !!f && f.sinf === "O'qituvchi"; }

async function royxatdanOtish({ ism, email, parol, sinf, fan }) {
  const cred = await authXizmati.createUserWithEmailAndPassword(email, parol);
  const malumot = { ism, email, sinf, fan: fan || null, ball: 0 };
  await db.collection('foydalanuvchilar').doc(cred.user.uid).set(malumot);
  const f = { id: cred.user.uid, ...malumot };
  _joriyF = f;
  return f;
}
async function tizimgaKirish(email, parol) {
  const cred = await authXizmati.signInWithEmailAndPassword(email, parol);
  const f = await foydalanuvchiIdBoyicha(cred.user.uid);
  _joriyF = f;
  return f;
}
async function chiqish() {
  await authXizmati.signOut();
  _joriyF = null;
}
async function ballQoshish(foydalanuvchiId, son) {
  const ref = db.collection('foydalanuvchilar').doc(foydalanuvchiId);
  await db.runTransaction(async (t) => {
    const doc = await t.get(ref);
    const joriyBall = doc.exists ? (doc.data().ball || 0) : 0;
    t.update(ref, { ball: joriyBall + son });
  });
  if (_joriyF && _joriyF.id === foydalanuvchiId) _joriyF.ball = (_joriyF.ball || 0) + son;
}
async function parolniTiklash(email) {
  return authXizmati.sendPasswordResetEmail(email);
}
async function profilIsminiYangilash(uid, ism) {
  await db.collection('foydalanuvchilar').doc(uid).update({ ism });
  if (_joriyF && _joriyF.id === uid) _joriyF.ism = ism;
}
async function profilParoliniYangilash(yangiParol) {
  return authXizmati.currentUser.updatePassword(yangiParol);
}

// ============ SAVOLLAR ============
async function savollarRoyxati() {
  const snap = await db.collection('savollar').orderBy('vaqt', 'desc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function savolIdBoyicha(id) {
  try {
    const doc = await db.collection('savollar').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (e) { return null; }
}
async function savolQoshish({ matn, tavsif, fan, muallif }) {
  const s = {
    matn, tavsif: tavsif || '', fan: fan || 'Umumiy',
    muallifId: muallif.id, muallifIsm: muallif.ism, muallifSinf: muallif.sinf,
    vaqt: Date.now(), foydaliBerganlar: [], javoblar: []
  };
  const ref = await db.collection('savollar').add(s);
  return { id: ref.id, ...s };
}
async function savolYangilash(savol) {
  const { id, ...malumot } = savol;
  await db.collection('savollar').doc(id).set(malumot);
}
async function savolOchirish(id) {
  await db.collection('savollar').doc(id).delete();
}
async function javobQoshish(savolId, { matn, muallif }) {
  const savol = await savolIdBoyicha(savolId);
  if (!savol) return null;
  const j = {
    id: yangiId(), matn, muallifId: muallif.id, muallifIsm: muallif.ism,
    muallifSinf: muallif.sinf, vaqt: Date.now(), ovozBerganlar: [], tasdiqlangan: false
  };
  savol.javoblar.push(j);
  await savolYangilash(savol);
  return j;
}

// ============ TESTLAR ============
async function testlarRoyxati() {
  const snap = await db.collection('testlar').orderBy('yaratilgan', 'desc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function testIdBoyicha(id) {
  try {
    const doc = await db.collection('testlar').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (e) { return null; }
}
async function testQoshish({ sarlavha, fan, savollar, muallif, vaqtDaqiqa }) {
  const t = {
    sarlavha, fan: fan || 'Umumiy', savollar,
    muallifId: muallif.id, muallifIsm: muallif.ism, yaratilgan: Date.now(),
    vaqtDaqiqa: vaqtDaqiqa || null
  };
  const ref = await db.collection('testlar').add(t);
  return { id: ref.id, ...t };
}
async function testYangilash(test) {
  const { id, ...malumot } = test;
  await db.collection('testlar').doc(id).set(malumot);
}
async function testOchirish(id) {
  const snap = await db.collection('natijalar').where('testId', '==', id).get();
  await Promise.all(snap.docs.map(d => d.ref.delete()));
  await db.collection('testlar').doc(id).delete();
}

// ============ NATIJALAR ============
async function testNatijalari(testId) {
  const snap = await db.collection('natijalar').where('testId', '==', testId).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => b.ball - a.ball || a.vaqt - b.vaqt);
}
async function natijaQoshish({ testId, foydalanuvchi, ball, jami }) {
  const n = {
    testId, foydalanuvchiId: foydalanuvchi.id, foydalanuvchiIsm: foydalanuvchi.ism,
    ball, jami, vaqt: Date.now()
  };
  const ref = await db.collection('natijalar').add(n);
  return { id: ref.id, ...n };
}

// ============ HEADERNI JORIY FOYDALANUVCHIGA MOSLASH ============
async function headerYangilash() {
  const idish = document.getElementById('header-amallar');
  if (!idish) return;
  const chizish = (f) => {
    if (f) {
      idish.innerHTML = `
        <a href="profil.html" class="header__foydalanuvchi">
          <div class="avatar avatar--kichik">${avatarBelgisi(f.ism)}</div>
          <span>${escapeHtml(f.ism.split(' ')[0])}</span>
        </a>
        <button class="tugma tugma--chiziqli" id="chiqish-tugma">Chiqish</button>
      `;
      const btn = document.getElementById('chiqish-tugma');
      if (btn) btn.addEventListener('click', async () => { await chiqish(); window.location.href = 'index.html'; });
    } else {
      idish.innerHTML = `
        <a href="kirish.html" class="tugma tugma--chiziqli">Kirish</a>
        <a href="kirish.html" class="tugma tugma--asosiy">Ro'yxatdan o'tish</a>
      `;
    }
  };
  chizish(await joriyFoydalanuvchi());
}
