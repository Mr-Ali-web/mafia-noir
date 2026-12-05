import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { HeroSection } from "@/components/landing/hero";
import { LiveRoomsSection } from "@/components/landing/live-rooms";
import { CHARACTERS } from "@/lib/game/characters";
import { ROLES } from "@/lib/game/roles";
import { CharacterPortrait } from "@/components/character-portrait";

export const metadata: Metadata = {
  title: "Mafia Noir — 3D mafia Telegram Mini App",
  description:
    "Do‘stlaring bilan 3D mafiya kechasini o‘yna: personaj tanla, xona och, kechada omon chiq. Rollar, jonli ovoz berish va matnli kelishuv bir joyda.",
};

const STEPS = [
  {
    index: "01",
    title: "Qabulxona",
    text: "Ism va personajni tanla, xona och yoki do‘stingning kodi bilan kir. Besh kishi tayyor bo‘lganda eshik yopiladi.",
    meta: "5–10 o‘yinchi",
  },
  {
    index: "02",
    title: "Kecha",
    text: "Shahar uxlaydi. Don nishonni tanlaydi, doktor kimnidir saqlaydi, komissar esa bitta ismni tekshiradi.",
    meta: "60 soniya",
  },
  {
    index: "03",
    title: "Muhokama",
    text: "Tong ochiladi: kim g‘oyib bo‘ldi? Savol ber, yolg‘onni tut, shubhani ochiq ayt. Kechasi yozgan mafiya — kunduzi jim.",
    meta: "120 soniya",
  },
  {
    index: "04",
    title: "Hukm",
    text: "Shahar eng xavfli odamni chiqaradi. Ovozlar teng bo‘lsa hech kim chiqmaydi — va kecha yana qaytadi.",
    meta: "45 soniya",
  },
];

const SAFETY = [
  {
    title: "Telegram tasdiqlash",
    text: "Mini app Telegram initData’ni serverda HMAC-SHA256 bilan tekshiradi. Brauzerda ochsang — mehmon sifatida o‘ynaysan.",
  },
  {
    title: "Yopiq kirish",
    text: "Har xona besh belgili kod bilan ochiladi. Kod tasodifiy, takrorlanmaydi; begona odam stolga o‘tira olmaydi.",
  },
  {
    title: "Xona nazorati",
    text: "Egasi tayyor bo‘lmagan o‘yinchini qabulxonada chiqaradi. Xabar 280 belgi, yuborish orasida 1.2 soniya cheklov.",
  },
  {
    title: "Rollar maxfiy",
    text: "Rol va komissar tekshiruvi faqat o‘z egasiga qaytadi. O‘lgan o‘yinchi ovoz bermaydi va yozmaydi.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <LiveRoomsSection />

        <section id="qoidalar" className="shell border-t border-[rgba(245,240,232,0.08)] py-16">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <span className="eyebrow">Qoidalar</span>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.2rem)]">
                To‘rt harakat —<br />
                <em>bir kecha</em>
              </h2>
            </div>
            <p className="lede lg:max-w-[52ch]">
              Mafia — jamoaviy mantiq o‘yini. Mafiya tunda tanlab o‘ldiradi, shahar kunduzi
              hukm chiqaradi. Har raund qisqa, lekin har bir ovoz hal qiluvchi.
            </p>
          </div>

          <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[rgba(245,240,232,0.08)] sm:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.index} className="bg-[#101019] p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-display text-[44px] leading-none text-rose/90">{step.index}</span>
                  <span className="tag rounded-full border border-[rgba(245,240,232,0.12)] px-2.5 py-1">
                    {step.meta}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl text-ivory">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[rgba(255,77,109,0.22)] bg-[rgba(255,77,109,0.06)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[62ch] text-sm leading-relaxed text-[#e4d8dc]">
              <span className="font-semibold text-ivory">G‘alaba sharti:</span> barcha mafiyachilar
              chiqarilsa — shahar yutadi. Mafiya soni tinch aholiga tenglashsa — kecha ularniki.
            </p>
            <Link href="/play" className="btn btn-ghost shrink-0">
              Stolni sinab ko‘r
            </Link>
          </div>
        </section>

        <section id="rollar" className="shell border-t border-[rgba(245,240,232,0.08)] py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Rollar</span>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.2rem)]">
                Stolda yashirin kartalar
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm leading-relaxed text-muted">
              Rollar serverda tasodifiy taqsimlanadi. Hech kim boshqaning kartasini ko‘rmaydi —
              faqat o‘z qobiliyatini biladi.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(ROLES).map((role) => (
              <article key={role.id} className="card flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border text-lg ${
                      role.team === "mafia"
                        ? "border-[rgba(255,77,109,0.4)] bg-[rgba(255,77,109,0.1)] text-rose"
                        : "border-[rgba(245,240,232,0.2)] bg-[rgba(245,240,232,0.05)] text-ivory"
                    }`}
                    aria-hidden
                  >
                    {role.glyph}
                  </span>
                  <span
                    className={`tag rounded-full px-2.5 py-1 ${
                      role.team === "mafia"
                        ? "border border-[rgba(255,77,109,0.4)] text-rose"
                        : "border border-[rgba(245,240,232,0.16)] text-muted"
                    }`}
                  >
                    {role.team === "mafia" ? "Mafiya" : "Shahar"}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl text-ivory">{role.name}</h3>
                <p className="mt-1 text-[13px] font-medium text-[#d9d2e0]">{role.ability}</p>
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{role.detail}</p>
              </article>
            ))}
            <article className="card flex flex-col justify-between gap-4 border-dashed p-5">
              <p className="text-[13px] leading-relaxed text-muted">
                <span className="font-semibold text-ivory">Taqsimot:</span> 5 kishida 2 mafiya, 10
                kishida 3 mafiya. Har o‘yinda don, komissar va doktor bo‘ladi.
              </p>
              <Link href="/play" className="link-underline self-start text-sm">
                Qabulxonaga o‘tish
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                  <path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </article>
          </div>
        </section>

        <section className="shell border-t border-[rgba(245,240,232,0.08)] py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Sahna qahramonlari</span>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.2rem)]">Har birining o‘z soyasi</h2>
            </div>
            <p className="max-w-[40ch] text-sm leading-relaxed text-muted">
              Personaj — ko‘rinish, rol emas. Uni qabulxonada almashtirasan, 3D stolda esa
              qahramoning o‘tirgan joydan ko‘rinadi.
            </p>
          </div>
          <div className="no-scrollbar mt-8 flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
            {CHARACTERS.map((character) => (
              <article
                key={character.id}
                className="card min-w-[240px] shrink-0 snap-start p-5 sm:min-w-0"
              >
                <div className="flex items-center gap-4">
                  <CharacterPortrait character={character.id} size={56} />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-xl text-ivory">{character.name}</h3>
                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-rose/90">
                      {character.epithet}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[12.5px] leading-relaxed text-muted">{character.blurb}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="xavfsizlik" className="shell py-16">
          <div className="overflow-hidden rounded-2xl border border-[rgba(245,240,232,0.12)] bg-[radial-gradient(90%_120%_at_15%_0%,rgba(255,77,109,0.16),transparent_55%),#101019]">
            <div className="grid gap-8 p-7 md:p-10 lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <span className="eyebrow">Xavfsiz o‘yin</span>
                <h2 className="display mt-4 text-[clamp(1.9rem,3.6vw,2.8rem)]">
                  Xona — yopiq,<br />
                  ovoz — aniq
                </h2>
                <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-muted">
                  Mafia kechasi hazil emas: kimningdir ovozi seni uyqudan uyg‘otadi. Shuning uchun
                  kirish, rollar va moderatsiya boshidanoq qat’iy.
                </p>
                <Link href="/play" className="btn btn-primary mt-6">
                  Xavfsiz xona ochish
                </Link>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {SAFETY.map((item, index) => (
                  <li key={item.title} className="rounded-xl border border-[rgba(245,240,232,0.1)] bg-[rgba(11,11,18,0.35)] p-4">
                    <span className="font-display text-sm text-rose">0{index + 1}</span>
                    <h3 className="mt-1 text-sm font-semibold text-ivory">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{item.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="shell pb-20">
          <div className="relative overflow-hidden rounded-2xl border border-[rgba(255,77,109,0.3)] bg-[#120b12] px-6 py-12 text-center sm:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,77,109,0.28),transparent_70%)]"
            />
            <div className="relative">
              <span className="eyebrow justify-center">Kecha boshlanadi</span>
              <h2 className="display mx-auto mt-4 max-w-[18ch] text-[clamp(2.1rem,5vw,3.4rem)]">
                Bugun qaysi hikoya bo‘ladi?
              </h2>
              <p className="mx-auto mt-4 max-w-[46ch] text-sm leading-relaxed text-muted">
                Xona och, kodni do‘stlaringga tashla. Besh daqiqadan keyin stolda qorong‘i
                kelishuvlar boshlanadi.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/play" className="btn btn-primary">
                  Xonaga kirish
                </Link>
                <Link href="/play?join=" className="btn btn-ghost">
                  Kod bilan kirish
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
