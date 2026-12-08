import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";

const BASE = import.meta.env.BASE_URL;
const STORE = "https://store.nanga.jp/products/";
const FILM = "https://www.youtube.com/watch?v=o5SkYybLLPg";

/* Aurora Tex Light, as listed on store.nanga.jp (8 Dec 2026): comfort and limit temperatures, total weight, lowest price incl. tax. */
const BAGS = [
  { n: "380DX", c: 3, l: -3, w: 760, p: 49500 },
  { n: "480DX", c: 0, l: -8, w: 870, p: 55000 },
  { n: "630DX", c: -6, l: -13, w: 1190, p: 67100 },
  { n: "780DX", c: -10, l: -18, w: 1310, p: 73700 },
  { n: "900DX", c: -14, l: -23, w: 1430, p: 80300 },
  { n: "1100DX", c: -20, l: -28, w: 1630, p: 90200 },
].map((b) => ({ ...b, id: b.n.replace("DX", ""), url: `${STORE}aurora-tex-light-${b.n.toLowerCase()}` }));
const MIN = -28, MAX = 10;
const yen = (v) => `¥${v.toLocaleString("en-US")}`;
const deg = (t) => `${t > 0 ? "+" : t < 0 ? "−" : ""}${Math.abs(t)}°`;

function pick(t) {
  const comfy = BAGS.find((b) => b.c <= t);                        // lightest bag that is comfortable at t
  const warm = BAGS.find((b) => b.l <= t && (!comfy || b.w < comfy.w)); // lighter one, if you sleep warm
  return { comfy, warm };
}

function Strip() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-red text-white text-[12.5px] sm:text-[13px] text-center py-1.5 px-3">
      Concept by Dhruv Paleja, not NANGA&rsquo;s official site
    </div>
  );
}

function Header() {
  return (
    <header className="bg-black pt-[30px]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 h-[72px] flex items-center justify-between">
        <img src={`${BASE}img/logo.svg`} alt="NANGA" className="h-[34px] sm:h-[40px] w-auto" />
        <a href="#me" className="text-white text-[14px] hover:text-fog">Who made this</a>
      </div>
    </header>
  );
}

/* Hero: the film's floating bags, and a temperature that falls. Each Aurora Tex Light bag appears as the night gets cold enough for it. */
function Hero() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(reduce ? -20 : 10);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduce) { setT(-20); return; }
    setT(10); let v = 10;
    const id = setInterval(() => { v -= 1; setT(v); if (v <= -20) clearInterval(id); }, 110);
    return () => clearInterval(id);
  }, [run, reduce]);
  const shown = BAGS.filter((b) => b.c >= t).reverse();
  return (
    <section className="relative bg-coal text-white overflow-hidden">
      <video className="absolute inset-0 w-full h-full object-cover opacity-70" src={`${BASE}v/float.mp4`} poster={`${BASE}v/float.jpg`} autoPlay muted loop playsInline aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-coal via-coal/70 to-coal/20" />
      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-10 pt-14 sm:pt-24 pb-16 sm:pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-end">
        <div>
          <p className="jp text-[14px] sm:text-[15px] text-fog">その夜は、何度まで下がりますか。</p>
          <h1 className="cond mt-3 uppercase font-extrabold text-[48px] sm:text-[84px] leading-[.92] tracking-[-.005em]">How cold is<br />your night?</h1>
          <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.7] text-white/85 max-w-[44ch]">
            Six Aurora Tex Light bags, one question. Slide to the coldest night you plan for, and the right bag shows up.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-[15px]">
            <a href="#find" className="bg-white text-black px-7 py-3.5 rounded-full hover:bg-mist">Find my bag</a>
            <button onClick={() => setRun((r) => r + 1)} className="text-white/80 border-b border-white/30 hover:border-white pb-0.5">Drop the temperature again</button>
          </div>
        </div>
        <div className="lg:justify-self-end">
          <div className="cond font-extrabold text-[110px] sm:text-[168px] leading-[.82] tabular-nums" aria-live="off">{deg(t)}</div>
          <ul className="mt-6 space-y-1.5 min-h-[198px] text-[15px] sm:text-[16px]">
            <AnimatePresence initial={false}>
              {shown.map((b) => (
                <motion.li key={b.n + run} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  className="flex gap-4"><span className="w-16 tabular-nums text-fog">{deg(b.c)}</span><span>Aurora Tex Light {b.n}</span></motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* The interactive part: slide to your coldest night. The answer uses NANGA's own comfort and limit temperatures. */
function Finder() {
  const [t, setT] = useState(-5);
  const { comfy, warm } = useMemo(() => pick(t), [t]);
  const pos = (v) => `${((v - MIN) / (MAX - MIN)) * 100}%`;
  const main = comfy || BAGS[BAGS.length - 1];
  return (
    <section id="find" className="scroll-mt-8">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 py-16 sm:py-24">
        <p className="jp text-[14px] text-steel">寝袋えらび</p>
        <h2 className="cond mt-2 uppercase font-extrabold text-[38px] sm:text-[58px] leading-[.95]">Slide to your coldest night</h2>
        <div className="mt-10 grid lg:grid-cols-[1fr_1fr] gap-10 lg:gap-16 items-start">
          <div>
            <div className="flex items-end gap-4">
              <span className="cond font-extrabold text-[96px] sm:text-[120px] leading-[.85] tabular-nums text-red">{deg(t)}</span>
              <span className="pb-2 text-[15px] text-steel">the coldest it gets<br />where you sleep</span>
            </div>
            <label className="sr-only" htmlFor="temp">Coldest night temperature in °C</label>
            <input id="temp" type="range" min={MIN} max={MAX} step={1} value={t} onChange={(e) => setT(+e.target.value)} className="temp mt-6" />
            <div className="relative h-5 text-[13px] text-steel tabular-nums"><span className="absolute left-0">{deg(MIN)}</span><span className="absolute -translate-x-1/2" style={{ left: pos(0) }}>0°</span><span className="absolute right-0">{deg(MAX)}</span></div>

            <div className="mt-10 border-t border-rule" role="img" aria-label="Comfort to limit range of each Aurora Tex Light bag, with your temperature as a line">
              {BAGS.map((b) => {
                const on = b === main;
                return (
                  <button key={b.n} onClick={() => setT(b.c)} className="w-full grid grid-cols-[4.5rem_1fr] items-center gap-3 py-2.5 border-b border-rule text-left group">
                    <span className={`text-[14px] font-medium ${on ? "text-red" : "text-ink group-hover:text-red"}`}>{b.n}</span>
                    <span className="relative h-5">
                      <span className="absolute inset-y-[7px] inset-x-0 bg-mist" />
                      <span className={`absolute inset-y-[5px] rounded-full ${on ? "bg-red" : "bg-steel/60"}`} style={{ left: pos(b.l), width: `calc(${pos(b.c)} - ${pos(b.l)})` }} />
                      <span className="absolute inset-y-0 w-[2px] bg-ink transition-[left] duration-150" style={{ left: pos(t) }} />
                    </span>
                  </button>
                );
              })}
              <p className="mt-3 text-[13px] text-steel">Each bar runs from the bag&rsquo;s limit temperature (left) to its comfort temperature (right). Tap a bag to jump to its comfort temperature.</p>
            </div>
          </div>

          <div className="border border-rule bg-white lg:sticky lg:top-14">
            <AnimatePresence mode="wait">
              <motion.div key={main.n + (comfy ? "c" : "x")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <img src={`${BASE}img/${main.id}.jpg`} alt={`NANGA Aurora Tex Light ${main.n}`} className="w-full aspect-[4/3] object-contain bg-white" />
                <div className="p-6 sm:p-8 bg-mist">
                  <p className="text-[14px] text-steel">{comfy ? "Comfortable on that night" : "Colder than this line is made for"}</p>
                  <h3 className="mt-1 cond uppercase font-extrabold text-[34px] sm:text-[42px] leading-none">Aurora Tex Light {main.n}</h3>
                  {!comfy && <p className="mt-3 text-[15px] leading-[1.6]">Even the 1100DX is only rated to {deg(main.l)} at its limit. Below {deg(-20)}, NANGA&rsquo;s expedition bags are the place to look.</p>}
                  <dl className="mt-6 grid grid-cols-2 gap-y-4 text-[15px]">
                    <div><dt className="text-[13px] text-steel">Comfort</dt><dd className="font-medium tabular-nums">{deg(main.c)}</dd></div>
                    <div><dt className="text-[13px] text-steel">Limit</dt><dd className="font-medium tabular-nums">{deg(main.l)}</dd></div>
                    <div><dt className="text-[13px] text-steel">Weight</dt><dd className="font-medium tabular-nums">{main.w.toLocaleString("en-US")} g</dd></div>
                    <div><dt className="text-[13px] text-steel">Price from</dt><dd className="font-medium tabular-nums">{yen(main.p)}</dd></div>
                  </dl>
                  {warm && comfy && (
                    <p className="mt-6 pt-5 border-t border-rule text-[15px] leading-[1.6]">
                      If you sleep warm, the <button onClick={() => setT(warm.c)} className="text-red border-b border-red/40 hover:border-red">{warm.n}</button> also
                      reaches {deg(t)} at its limit, and it is {(main.w - warm.w).toLocaleString("en-US")}&nbsp;g lighter.
                    </p>
                  )}
                  <a href={main.url} className="mt-7 inline-block bg-black text-white px-6 py-3 rounded-full text-[14px] hover:bg-red">See the {main.n} on the NANGA store</a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

const CLIPS = [
  { id: "heat", h: "Your own heat, sent back", p: "A thin aluminium coating bounces back the warmth your body gives off." },
  { id: "vent", h: "A vent for milder nights", p: "A zip at the waist lets heat and damp out, so one bag covers more of the year." },
  { id: "down", h: "Down that shrugs off water", p: "The down is treated to repel water, so it keeps its loft when the tent gets damp." },
];
function Inside() {
  return (
    <section className="bg-coal text-white">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 py-16 sm:py-24">
        <p className="jp text-[14px] text-fog">暖かさの解剖学</p>
        <h2 className="cond mt-2 uppercase font-extrabold text-[38px] sm:text-[58px] leading-[.95]">What the bag is doing all night</h2>
        <div className="mt-10 grid md:grid-cols-3 gap-8">
          {CLIPS.map((c) => (
            <figure key={c.id}>
              <video className="w-full aspect-[4/3] object-cover bg-black" src={`${BASE}v/${c.id}.mp4`} poster={`${BASE}v/${c.id}.jpg`} autoPlay muted loop playsInline aria-label={c.h} />
              <figcaption className="mt-4">
                <h3 className="text-[19px] font-medium">{c.h}</h3>
                <p className="mt-2 text-[15px] leading-[1.65] text-white/75">{c.p}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-10 text-[14px] text-white/60">Clips from NANGA&rsquo;s film <a href={FILM} className="text-white border-b border-white/30 hover:border-white">The Anatomy of Warmth</a>.</p>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section>
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 py-16 sm:py-24 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-20">
        <h2 className="cond uppercase font-extrabold text-[36px] sm:text-[52px] leading-[.95]">People shop by night, not by down weight</h2>
        <div className="text-[16px] sm:text-[17px] leading-[1.8] space-y-5 max-w-[54ch]">
          <p>
            The store lists the Aurora Tex Light bags by their down number, 380 to 1100. The comfort and limit temperatures that answer the real question are inside each product page.
          </p>
          <p>
            This finder puts those same numbers first. It works for any line with an EN rating, in Japanese or English, and it could sit right on the collection page.
          </p>
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="bg-black text-white scroll-mt-8">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 py-16 sm:py-24 grid lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-20">
        <h2 className="cond uppercase font-extrabold text-[44px] sm:text-[64px] leading-[.92]">Hello, I&rsquo;m Dhruv</h2>
        <div className="text-[16px] sm:text-[17px] leading-[1.8] space-y-5 max-w-[56ch] text-white/85">
          <p>I&rsquo;m 20 and I live in Mumbai. I build websites, edit video, and run SEO and ads. Our astrology app at Soul Yatri is used by 5,000 astrologers.</p>
          <p>I saw NANGA is hiring for the online store. I&rsquo;d love to help from here with pages, video and search, starting with tools like this one.</p>
          <p className="flex flex-wrap gap-x-7 gap-y-2 pt-2 text-[15px] text-white [&>a]:border-b [&>a]:border-white/40 hover:[&>a]:border-white [&>a]:pb-0.5">
            <a href="https://dhruvpaleja.vercel.app">My work</a>
            <a href="https://www.youtube.com/@dhruvpaleja4090">YouTube</a>
            <a href="https://x.com/dhruvpaleja_19">X</a>
            <a href="https://www.instagram.com/dhruvpaleja19/">Instagram</a>
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-black text-white/60 border-t border-white/10">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 py-10 text-[13px] leading-[1.7] max-w-[96ch]">
        Unofficial concept by Dhruv Paleja. Not made by, endorsed by, or affiliated with NANGA Co., Ltd. The logo, product photos, temperatures, weights and prices come from
        nanga.jp and store.nanga.jp, and the clips from NANGA&rsquo;s film The Anatomy of Warmth; they are used here only to show the idea. Check the store for current details.
        Nothing on this page sells anything or collects data.
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.12 });
    let id; const raf = (t) => { l.raf(t); id = requestAnimationFrame(raf); }; id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); l.destroy(); };
  }, []);
  return (
    <>
      <Strip />
      <Header />
      <main>
        <Hero />
        <Finder />
        <Inside />
        <Why />
        <Me />
      </main>
      <Footer />
    </>
  );
}
