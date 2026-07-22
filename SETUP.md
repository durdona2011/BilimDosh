# BilimDosh — Firebase sozlash va internetga chiqarish qo'llanmasi

Ilova endi **Firebase** orqali ishlaydi — bu degani, barcha foydalanuvchilar
(o'qituvchilar va o'quvchilar) **bitta umumiy ma'lumot bazasini** ko'radi.
Ishga tushirishdan oldin quyidagi qadamlarni bajaring.

---

## 1-qadam: Firebase loyihasini yarating

1. [console.firebase.google.com](https://console.firebase.google.com) ga Google hisobingiz bilan kiring.
2. **"Add project" / "Loyiha qo'shish"** tugmasini bosing.
3. Loyihaga nom bering (masalan `bilimdosh`), davom eting. Google Analytics — ixtiyoriy, o'chirib qo'ysangiz ham bo'ladi.

## 2-qadam: Authentication'ni yoqing

1. Chap menyudan **Build → Authentication** ga o'ting.
2. **"Get started"** tugmasini bosing.
3. **Sign-in method** bo'limida **Email/Password** ni tanlab, **yoqing (Enable)** va saqlang.

## 3-qadam: Firestore ma'lumot bazasini yarating

1. Chap menyudan **Build → Firestore Database** ga o'ting.
2. **"Create database"** tugmasini bosing.
3. **Production mode** ni tanlang (Test mode emas — u 30 kundan keyin avtomatik yopiladi).
4. Sizga yaqin serverni tanlang (masalan `eur3 (europe-west)` yoki `asia-south1`).

## 4-qadam: Xavfsizlik qoidalarini qo'ying

1. Firestore Database ichida **Rules** bo'limiga o'ting.
2. Ushbu loyihadagi **`firestore.rules`** faylining butun mazmunini nusxalab, u yerga joylashtiring.
3. **"Publish"** tugmasini bosing.

Bu qoidalar: hamma ma'lumotni o'qiy oladi (savollar, testlar, reyting ko'rinishi uchun),
lekin faqat tizimga kirgan foydalanuvchi yoza oladi, va faqat o'zining profilini/testini o'zgartira oladi.

## 5-qadam: Web ilova kalitlarini oling

1. Loyiha sozlamalariga o'ting: chap yuqoridagi ⚙️ belgisi → **Project settings**.
2. Pastga tushib, **"Your apps"** bo'limida **`</>`** (Web) belgisini bosing.
3. Ilovaga nom bering (masalan `bilimdosh-web`), **"Register app"**.
4. Sizga shunga o'xshash kod ko'rsatiladi:
   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "bilimdosh-xxxxx.firebaseapp.com",
     projectId: "bilimdosh-xxxxx",
     storageBucket: "bilimdosh-xxxxx.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef123456"
   };
   ```
5. Shu qiymatlarni loyihadagi **`firebase-config.js`** fayliga nusxalang (o'zingiznikini qo'ying, namunani emas).

## 6-qadam: Internetga chiqarish

Ikkita oson yo'l bor — ikkalasi ham bepul:

### A) Firebase Hosting (tavsiya etiladi, chunki bir xil Google hisobida hammasi)
Kompyuteringizda [Node.js](https://nodejs.org) o'rnatilgan bo'lishi kerak, so'ng terminalda:
```bash
npm install -g firebase-tools
firebase login
cd bilimdosh-papkasi
firebase init hosting
firebase deploy
```
`firebase init` so'ragan savollarda: "Use an existing project" → o'z loyihangizni tanlang,
public directory sifatida `.` (joriy papka) ni ko'rsating.

### B) Netlify (eng oddiy — kod yozish shart emas)
1. [app.netlify.com/drop](https://app.netlify.com/drop) sahifasini oching.
2. Butun `bilimdosh` papkasini shu yerga sudrab tashlang (drag & drop).
3. Bir necha soniyada tayyor havola beriladi.

Ikkala holatda ham sayt avtomatik **HTTPS** bilan ishga tushadi.

---

## Tekshirib ko'ring

Joylashtirgandan so'ng:
1. Saytni oching, **"Ro'yxatdan o'tish"** orqali test hisob yarating.
2. Firebase Console → Authentication'da yangi foydalanuvchi paydo bo'lganini tekshiring.
3. Firebase Console → Firestore Database'da `foydalanuvchilar` to'plami (collection) yaratilganini ko'ring.
4. Bir savol yozib ko'ring — `savollar` to'plamida paydo bo'lishi kerak.
5. Boshqa brauzerda (yoki incognito rejimda) saytni oching — yozgan savolingiz **u yerda ham ko'rinishi** kerak. Aynan shu — umumiy ma'lumot bazasining isboti.

---

## Muhim eslatmalar

- **`firebase-config.js`** faylidagi `apiKey` ochiq ko'rinsa ham xavfli emas — Firebase xavfsizligi shu kalitda emas, balki yuqoridagi **Firestore Rules**'da. Shuning uchun 4-qadamni albatta bajaring.
- Agar kelajakda ko'p foydalanuvchi kutilsa, Firebase'ning bepul (Spark) tarifi kunlik o'qish/yozish limitiga ega — o'sish bilan **Blaze** (to'lovli, lekin arzon) tarifga o'tish kerak bo'lishi mumkin.
- Iconlar (`icon-192.png`, `icon-512.png`) hozircha oddiy "B" harfi — nashrdan oldin haqiqiy logotipga almashtiring.
