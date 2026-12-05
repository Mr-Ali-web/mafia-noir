# Mafia Noir

3D mafiya o‘yini — Telegram Mini App va brauzer uchun. Qorong‘i sahna, yashirin rollar va real vaqtda ovoz berish.

## Nima bor

- **3D sahna** — React Three Fiber; qahramonlar primitivlardan yasalgan, spot chiroq va soyalar. WebGL yo‘q bo‘lsa poster-fallback.
- **Landing** — hero, jonli xonalar ro‘yxati, qoidalar, rollar, 6 personaj.
- **Qabulxona** — xona ochish yoki 5 belgili kod bilan kirish.
- **O‘yin** — 5–10 o‘yinchi; don, mafiya, komissar, doktor, fuqaro. Kecha harakatlari, kunduzgi muhokama, ovoz berish, natija.
- **Chat** — kunduzi umumiy stol, kechasi faqat mafiya kanali. 280 belgi, 1.2 s cheklov.
- **Telegram** — `initData` serverda HMAC-SHA256 bilan tekshiriladi; bot webhook `/start` tugmasini beradi.

## Ishga tushirish

```bash
npm install
npm run dev
```

`http://localhost:3000`.

```bash
npm test        # dvigatel va Telegram imzo testlari
npm run lint
npm run build
npm run bench   # buildView / advance tezligi
```

## Muhit o‘zgaruvchilari

`.env.example` dan nusxa oling:

| Nom | Ma’nosi |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | BotFather bergan token. Bo‘lmasa o‘yin mehmon rejimida ishlaydi. |
| `TELEGRAM_WEBHOOK_SECRET` | Telegram webhook maxfiy kaliti. |
| `APP_URL` | Ommaviy https manzil, masalan `https://mafia-noir.vercel.app`. |

Telegram botni ulash:

```bash
npm run telegram:webhook
```

Skript `APP_URL/api/telegram/webhook` manzilini ro‘yxatdan o‘tkazadi.

## Arxitektura

```
src/app            sahifalar va API route’lar
src/components     3D sahna, landing, o‘yin UI
src/lib/game       o‘yin dvigateli, rollar, view (testlar bilan)
src/lib/rooms      in-memory xona store
src/lib/telegram   initData tekshiruvi, bot yordamchilari
```

API:

- `GET /api/rooms` — ochiq xonalar
- `POST /api/rooms` — xona ochish
- `GET /api/rooms/[code]` — holat (`x-player-token` ixtiyoriy)
- `POST /api/rooms/[code]/join` — kod bilan kirish
- `POST /api/rooms/[code]/action` — `ready`, `character`, `start`, `night`, `vote`, `chat`, `settings`, `kick`, `leave`
- `POST /api/telegram/webhook` — bot yangilanishlari

## Cheklovlar

Xonalar jarayon xotirasida saqlanadi: bitta instansiya uchun ishlaydi, server qayta ishga tushsa o‘yinlar yo‘qoladi. Ko‘p instansiya uchun Redis/Postgres bilan `src/lib/rooms/store.ts` almashtirilishi kerak.

## Deploy

Vercel: repo’ni import qiling, `APP_URL` va `TELEGRAM_BOT_TOKEN` ni qo‘shing, keyin webhook skriptini ishga tushiring.

Render: repoda `render.yaml` bor — Render’da **New → Blueprint** ni tanlab `Mr-Ali-web/mafia-noir` reponi ulang. Blueprint `mafia-noir` web servisini (free, frankfurt, Node 22) yaratadi va `APP_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` qiymatlarini so‘raydi. Deploy tugagach manzilni `APP_URL` ga yozing va `npm run telegram:webhook` ni ishga tushiring.
