// ============ KESH NOMI VA VERSIYASI ============
// Fayllarni o'zgartirganingizda shu raqamni oshiring (v3 -> v4),
// shunda foydalanuvchilar eski keshdan emas, yangilangan fayllardan foydalanadi.
const KESH_NOMI = 'bilimdosh-kesh-v4';

// Offlayn rejimda ham ishlashi uchun saqlanadigan fayllar
// (E'TIBOR: Firebase CDN skriptlari internetdan yuklanadi, shuning
// uchun to'liq offlayn ishlash uchun internet birinchi marta kerak)
const SAQLANADIGAN_FAYLLAR = [
  './',
  './index.html',
  './kirish.html',
  './savol.html',
  './profil.html',
  './testlar.html',
  './test-yaratish.html',
  './test-yechish.html',
  './reyting.html',
  './shartlar.html',
  './maxfiylik.html',
  './style.css',
  './kirish.css',
  './savol.css',
  './profil.css',
  './test.css',
  './firebase-config.js',
  './db.js',
  './script.js',
  './kirish.js',
  './savol.js',
  './profil.js',
  './testlar.js',
  './test-yaratish.js',
  './test-yechish.js',
  './reyting.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// ============ O'RNATISH: fayllarni keshga saqlash ============
self.addEventListener('install', (hodisa) => {
  hodisa.waitUntil(
    caches.open(KESH_NOMI).then((kesh) => {
      return kesh.addAll(SAQLANADIGAN_FAYLLAR);
    })
  );
  self.skipWaiting();
});

// ============ FAOLLASHTIRISH: eski keshlarni tozalash ============
self.addEventListener('activate', (hodisa) => {
  hodisa.waitUntil(
    caches.keys().then((keshlar) => {
      return Promise.all(
        keshlar
          .filter((nom) => nom !== KESH_NOMI)
          .map((nom) => caches.delete(nom))
      );
    })
  );
  self.clients.claim();
});

// ============ SO'ROVLARNI USHLAB OLISH: AVVAL INTERNET, BO'LMASA KESH ============
// (Bu tartib — "network-first" — sahifa har doim ENG YANGI faylni ko'rsatadi.
// Internet yo'q bo'lgandagina eski keshdagi nusxa ishlatiladi.)
self.addEventListener('fetch', (hodisa) => {
  if (hodisa.request.method !== 'GET') return;
  hodisa.respondWith(
    fetch(hodisa.request)
      .then((javob) => {
        const nusxa = javob.clone();
        caches.open(KESH_NOMI).then((kesh) => kesh.put(hodisa.request, nusxa));
        return javob;
      })
      .catch(() => caches.match(hodisa.request))
  );
});
