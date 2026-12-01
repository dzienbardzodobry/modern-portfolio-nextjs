"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ContactForm from "./ContactForm";

type DemoKey = "catering" | "beauty" | "local";
type EstimateKind = "landing" | "web" | "mobile";
type Formation = "4-3-3" | "4-2-3-1" | "3-5-2";

type FridgeItem = {
  id: number;
  name: string;
  days: number;
  icon: string;
};

const EMAIL = "jszkontakt495@gmail.com";
const EASE = [0.22, 1, 0.36, 1] as const;

const techStack = [
  "Next.js", "React", "TypeScript", "Kotlin", "Jetpack Compose",
  "Spring Boot", "Tailwind CSS", "Firebase", "REST API", "SQL",
];

const demos: Record<DemoKey, {
  tab: string; label: string; name: string; headline: string; copy: string;
  button: string; accent: string; soft: string; metric: string;
}> = {
  catering: {
    tab: "Catering", label: "Catering dietetyczny", name: "DOBRY SKŁAD",
    headline: "Twoja dieta. Twój rytm. Nasza kuchnia.",
    copy: "Świeże zestawy z dostawą pod drzwi. Wybierz kaloryczność i zacznij od jutra.",
    button: "Wybieram dietę", accent: "#d7ff6f", soft: "#eefbc9",
    metric: "dostawa 7 dni w tygodniu",
  },
  beauty: {
    tab: "Beauty", label: "Studio kosmetyczne", name: "MØA STUDIO",
    headline: "Pielęgnacja, która zaczyna się od Ciebie.",
    copy: "Kameralne studio, świadome rytuały i prosta rezerwacja wizyty online.",
    button: "Umów wizytę", accent: "#ffc3dc", soft: "#fff0f6",
    metric: "rezerwacja w 60 sekund",
  },
  local: {
    tab: "Usługi", label: "Firma lokalna", name: "NORD / REMONTY",
    headline: "Solidna realizacja. Bez pustych obietnic.",
    copy: "Wykończenia wnętrz, konkretna wycena i portfolio prac, które mówi samo za siebie.",
    button: "Zapytaj o termin", accent: "#80c7ff", soft: "#e4f3ff",
    metric: "bezpłatna wycena lokalna",
  },
};

const services = [
  {
    number: "01", title: "Strony WWW",
    description: "Wizytówki, landing page i rozbudowane strony, które budzą zaufanie i prowadzą klienta prosto do kontaktu.",
    chips: ["design od zera", "mobile first", "SEO"],
  },
  {
    number: "02", title: "Aplikacje webowe",
    description: "Panele klienta, konfiguratory, kalkulatory i systemy dopasowane do realnego procesu w Twojej firmie.",
    chips: ["React / Next.js", "API", "panele CMS"],
  },
  {
    number: "03", title: "Aplikacje Android",
    description: "Lekkie, natywne aplikacje w Kotlinie — od pomysłu i interfejsu aż po wsparcie przy publikacji.",
    chips: ["Kotlin", "Jetpack Compose", "Firebase"],
  },
];

const projects = [
  {
    title: "System Obsługi Kateringu", type: "Full-stack / projekt zespołowy",
    description: "Zarządzanie zamówieniami, logistyką i dietami. Backend Spring Boot z JWT obsługuje klientów, menedżerów i sekcję kuchni.",
    technologies: ["Spring Boot", "React", "Spring Security", "SQL"],
    href: "https://drive.google.com/file/d/1fDpA29kAtXJwK-9NYVmfm1cLY6pw-5yZ/view?usp=drive_link",
    external: true, accent: "#ff9a62", visual: "catering", cta: "Zobacz kod źródłowy",
  },
  {
    title: "PC Configurator PRO", type: "System webowy",
    description: "Konfigurator z walidacją kompatybilności części, filtrami, kalkulatorem bottlenecku i estymacją FPS.",
    technologies: ["Next.js", "TypeScript", "Algorytmy"], href: "/konfigurator",
    external: false, accent: "#78bfff", visual: "pc", cta: "Uruchom aplikację",
  },
  {
    title: "UI Form Builder", type: "Aplikacja webowa",
    description: "Kreator formularzy działający w czasie rzeczywistym: pola, kolejność, motyw i eksport gotowej struktury JSON oraz HTML.",
    technologies: ["React", "TypeScript", "Live preview"], href: "/kreator-formularzy",
    external: false, accent: "#bd8cff", visual: "form", cta: "Wypróbuj kreator",
  },
  {
    title: "Symulator Telemetrii ECU", type: "Dane na żywo",
    description: "Interaktywny panel diagnostyczny silnika z symulacją usterek, parametrami live i terminalem analitycznym.",
    technologies: ["React", "Telemetry", "UI systems"], href: "/telemetria",
    external: false, accent: "#62e6d1", visual: "telemetry", cta: "Otwórz inspekcję",
  },
];

const faqs = [
  {
    question: "Czy mogę zamówić prostą stronę dla małej firmy?",
    answer: "Tak. Tworzę zarówno konkretne strony-wizytówki dla lokalnych usług, cateringu czy specjalistów, jak i większe aplikacje. Zakres dobieramy do celu i budżetu.",
  },
  {
    question: "Czy dostanę projekt dopasowany do telefonu?",
    answer: "Tak — widok mobilny projektuję od początku, a nie jako dodatek. Strona ma być wygodna na telefonie, tablecie i komputerze.",
  },
  {
    question: "Czy będę mógł sam zmieniać treści?",
    answer: "Jeśli tego potrzebujesz, dodam prosty panel zarządzania. Przy mniejszej stronie mogę też przygotować łatwy model późniejszych aktualizacji.",
  },
  {
    question: "Jak wygląda płatność i start współpracy?",
    answer: "Najpierw bezpłatnie omawiamy pomysł i zakres. Po akceptacji wyceny ustalamy etapy, terminy i zasady płatności — wszystko jasno przed rozpoczęciem pracy.",
  },
];

const initialFridgeItems: FridgeItem[] = [
  { id: 1, name: "Ogórki kiszone", days: 14, icon: "🥒" },
  { id: 2, name: "Smalec gęsi", days: 7, icon: "🍯" },
  { id: 3, name: "Mleko 3.2%", days: 2, icon: "🥛" },
  { id: 4, name: "Jogurt naturalny", days: 1, icon: "🥣" },
];

const quickFridgePresets = [
  { name: "Jajka", days: 10, icon: "🥚" },
  { name: "Ser żółty", days: 6, icon: "🧀" },
  { name: "Pomidory", days: 3, icon: "🍅" },
];

const formationRows: Record<Formation, number[]> = {
  "4-3-3": [3, 3, 4, 1],
  "4-2-3-1": [1, 3, 2, 4, 1],
  "3-5-2": [2, 5, 3, 1],
};

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TelemetryVisual() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 6), 1400);
    return () => window.clearInterval(id);
  }, []);

  const rpm = [914, 1280, 2140, 1850, 980, 920][tick];
  const temp = [90, 90, 91, 91, 90, 90][tick];
  const boost = ["0.39", "0.62", "1.14", "0.88", "0.45", "0.41"][tick];
  const lambda = ["0.46", "0.52", "0.78", "0.64", "0.49", "0.47"][tick];

  return (
    <div className="relative h-64 shrink-0 overflow-hidden rounded-[22px] bg-[#0b1515] p-5">
      <div className="relative flex items-center justify-between text-[9px] font-black tracking-[.2em] text-emerald-200/50">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          ECU // LIVE
        </span>
        <span>66 Hz</span>
      </div>
      <div className="relative mt-4 grid grid-cols-2 gap-2.5">
        {[["RPM", String(rpm)], ["TEMP", `${temp}°C`], ["BOOST", boost], ["LAMBDA", lambda]].map(([k, v], i) => (
          <div key={k} className="rounded-xl border border-emerald-200/10 bg-black/25 p-2.5">
            <p className="text-[8px] tracking-widest text-emerald-100/40">{k}</p>
            <p className="mt-1 font-mono text-lg font-black text-emerald-100">{v}</p>
            <div className="mt-1.5 flex h-3.5 items-end gap-0.5">
              {[7, 12, 8, 15, 10, 14, 9, 16, 11, 13].map((h, j) => {
                const dynamicH = Math.max(3, ((h + i * 2 + ((tick + j) % 4) * 2) % 14) + 3);
                return (
                  <span
                    key={j}
                    className="w-full rounded-t-sm bg-emerald-300/45 transition-all duration-500"
                    style={{ height: `${dynamicH}px` }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectVisual({ type, accent }: { type: string; accent: string }) {
  if (type === "catering") {
    return (
      <div className="relative h-64 shrink-0 overflow-hidden rounded-[22px] bg-[#151711] p-5">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20 blur-3xl transition duration-500 group-hover:opacity-35" style={{ background: accent }} />
        <div className="relative flex items-center justify-between text-[9px] font-black tracking-[.2em] text-white/50">
          <span>ORDER FLOW</span>
          <span className="flex items-center gap-1.5 text-orange-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-300" />
            LIVE
          </span>
        </div>
        <div className="relative mt-4 space-y-2.5">
          {["Zamówienie #2048", "Płatność potwierdzona", "Przekazano do kuchni"].map((label, i) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[.035] p-2.5 transition duration-300 group-hover:translate-x-1"
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                style={{ background: i === 2 ? accent : "#262a24", color: i === 2 ? "#111" : "#8c938a" }}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-white/80">{label}</p>
                <div className="mt-1.5 h-1 rounded-full bg-white/8">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${95 - i * 19}%`, background: accent, opacity: 0.75 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (type === "pc") {
    return (
      <div className="relative h-64 shrink-0 overflow-hidden rounded-[22px] bg-[#0d1218] p-5">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "linear-gradient(rgba(120,191,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(120,191,255,.18) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative flex h-full items-center justify-center">
          <div className="relative h-36 w-32 rounded-xl border border-blue-300/25 bg-[#111a24] p-3 shadow-[0_0_50px_rgba(120,191,255,.15)] transition duration-500 group-hover:scale-105">
            <div className="absolute left-4 top-4 flex h-16 w-16 items-center justify-center rounded-full border-4 border-blue-300/25">
              <div
                className="h-10 w-10 rounded-full border border-dashed border-blue-300/45 bg-blue-300/5 animate-spin"
                style={{ animationDuration: "8s" }}
              />
            </div>
            <div className="absolute bottom-4 left-4 right-4 space-y-2">
              <div className="h-2 rounded bg-blue-300/25" />
              <div className="h-2 w-2/3 rounded bg-blue-300/15" />
            </div>
            <div className="absolute -right-10 top-14 rounded-lg border border-blue-300/25 bg-[#111a24] px-3 py-2 text-[9px] font-bold text-blue-200 shadow-lg">
              98% zgodności
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "form") {
    return (
      <div className="relative h-64 shrink-0 overflow-hidden rounded-[22px] bg-[#14101a] p-5">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-black tracking-[.2em] text-purple-200/50">FORM.JSON</span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-purple-300 shadow-[0_0_12px_#bd8cff]" />
        </div>
        <div className="mt-4 grid grid-cols-[.72fr_1.28fr] gap-3">
          <div className="space-y-2 rounded-xl border border-white/8 bg-white/[.025] p-3">
            {["name", "email", "message"].map((x, i) => (
              <div key={x} className="rounded-md border border-purple-300/15 bg-black/20 px-2 py-2 text-[8px] text-white/55 transition duration-300 group-hover:border-purple-300/35">
                <span className="text-purple-300">{i + 1}</span> {x}
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-[#f5f1fb] p-3 text-[#281f32] transition duration-500 group-hover:-translate-y-0.5">
            <p className="text-[10px] font-black">Napisz do nas</p>
            <p className="mt-1 text-[7px] opacity-50">Odpowiadam w 24h.</p>
            <div className="mt-3 space-y-2">
              <div className="h-6 rounded-md border border-black/10 bg-white" />
              <div className="h-10 rounded-md border border-black/10 bg-white" />
              <div className="h-6 rounded-md bg-purple-500" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  return <TelemetryVisual />;
}

function BrowserConcept({ active, setActive }: { active: DemoKey; setActive: (key: DemoKey) => void }) {
  const demo = demos[active];
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
      className="browser-frame relative mx-auto w-full max-w-[610px]"
    >
      <div
        className="absolute -inset-8 rounded-[54px] opacity-25 blur-3xl transition-all duration-700"
        style={{ background: `radial-gradient(circle, ${demo.accent}, transparent 64%)` }}
      />
      <div className="glass relative overflow-hidden rounded-[26px] p-2 shadow-[0_36px_110px_rgba(0,0,0,.45)]">
        <div className="flex h-9 items-center gap-2 px-3">
          <span className="h-2 w-2 rounded-full bg-[#ff6d67]" />
          <span className="h-2 w-2 rounded-full bg-[#ffca58]" />
          <span className="h-2 w-2 rounded-full bg-[#65cf79]" />
          <div className="mx-auto flex h-5 w-1/2 items-center justify-center rounded-md bg-white/[.045] text-[8px] text-white/35">
            twojafirma.pl
          </div>
        </div>
        <div className="overflow-hidden rounded-[19px] bg-[#f4f1e9] text-[#121413]">
          <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
            <span className="text-[10px] font-black tracking-[.12em]">{demo.name}</span>
            <div className="flex items-center gap-3 text-[7px] font-bold text-black/50">
              <span>OFERTA</span>
              <span>O NAS</span>
              <span>KONTAKT</span>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="grid min-h-[350px] grid-cols-1 sm:grid-cols-[1.04fr_.96fr]"
            >
              <div className="flex flex-col justify-center p-7 sm:p-8">
                <span className="mb-5 w-fit rounded-full border border-black/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-[.15em]">
                  {demo.label}
                </span>
                <h3 className="display text-balance text-[31px] leading-[.98] sm:text-[38px]">{demo.headline}</h3>
                <p className="mt-4 max-w-[270px] text-[10px] leading-relaxed text-black/55">{demo.copy}</p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="rounded-full px-4 py-2 text-[9px] font-black text-black" style={{ background: demo.accent }}>
                    {demo.button}
                  </span>
                  <span className="text-[8px] font-bold text-black/45">Zobacz menu →</span>
                </div>
              </div>
              <div className="relative min-h-56 overflow-hidden p-5" style={{ background: demo.soft }}>
                <div className="absolute -right-12 -top-10 h-44 w-44 rounded-full bg-white/60" />
                {active === "catering" && (
                  <div className="relative flex h-full items-center justify-center">
                    <div className="h-44 w-44 rounded-full border-[18px] border-white bg-[#e0bc83] shadow-2xl shadow-black/10">
                      <div
                        className="m-auto mt-5 h-24 w-24 rounded-full"
                        style={{ background: "conic-gradient(#78a960 0 22%, #f4d07a 22% 44%, #ef826c 44% 62%, #faf4d9 62% 82%, #8eb76f 82%)" }}
                      />
                    </div>
                    <span className="absolute bottom-8 right-4 rotate-[-6deg] rounded-full bg-[#191b18] px-3 py-2 text-[8px] font-black text-white">
                      1200 kcal
                    </span>
                  </div>
                )}
                {active === "beauty" && (
                  <div className="relative flex h-full items-center justify-center">
                    <div className="h-52 w-36 rotate-3 rounded-t-[72px] rounded-b-3xl bg-gradient-to-b from-[#e8b9c8] to-[#8d5c72] shadow-2xl shadow-pink-900/20">
                      <div className="mx-auto mt-12 h-20 w-20 rounded-full border border-white/40 bg-white/15" />
                    </div>
                    <span className="absolute bottom-8 left-1 rounded-full bg-white px-3 py-2 text-[8px] font-black shadow-lg">
                      skin first ✦
                    </span>
                  </div>
                )}
                {active === "local" && (
                  <div className="relative h-full">
                    <div className="absolute inset-x-3 bottom-8 top-8 skew-x-[-8deg] rounded-xl bg-[#334b5f] shadow-2xl">
                      <div className="absolute inset-3 rounded-lg border border-white/15 bg-[linear-gradient(135deg,transparent_45%,rgba(255,255,255,.12)_46%,transparent_48%)]" />
                    </div>
                    <div className="absolute bottom-4 left-0 rounded-lg bg-[#f6b54d] px-4 py-3 text-[8px] font-black">
                      12 LAT DOŚWIADCZENIA
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="flex items-center justify-between border-t border-black/8 px-5 py-3 text-[8px] font-bold text-black/45">
            <span>● {demo.metric}</span>
            <span>Projekt dopasowany do marki</span>
          </div>
        </div>
      </div>
      <div className="relative mt-5 flex flex-wrap justify-center gap-2" aria-label="Wybierz przykładową branżę">
        {(Object.keys(demos) as DemoKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={`rounded-full border px-4 py-2 text-[11px] font-bold transition ${
              active === key ? "border-white/30 bg-white text-black" : "border-white/10 bg-white/[.025] text-white/45 hover:text-white"
            }`}
            aria-pressed={active === key}
          >
            {demos[key].tab}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

function MobileLabPhone({ mobileApp }: { mobileApp: "eco" | "football" }) {
  // EcoFridge interactive state
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>(initialFridgeItems);
  const [addingProduct, setAddingProduct] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductDays, setNewProductDays] = useState("5");

  // Football Manager interactive state
  const [fmView, setFmView] = useState<"match" | "squad">("match");
  const [formation, setFormation] = useState<Formation>("4-3-3");
  const [fmForm, setFmForm] = useState<string[]>(["W", "W", "R", "W", "P"]);
  const [morale, setMorale] = useState(86);
  const [lastScore, setLastScore] = useState<string | null>(null);

  const expiringCount = fridgeItems.filter((item) => item.days <= 3).length;

  const addFridgeItem = (name: string, days: number, icon = "🛒") => {
    const clean = name.trim();
    if (!clean) return;
    setFridgeItems((prev) => [{ id: Date.now(), name: clean, days: Math.max(1, days), icon }, ...prev]);
    setNewProductName("");
    setNewProductDays("5");
    setAddingProduct(false);
  };

  const removeFridgeItem = (id: number) => {
    setFridgeItems((prev) => prev.filter((item) => item.id !== id));
  };

  const simulateMatch = () => {
    const outcomes = [
      { score: "2 : 0", result: "W", delta: 4 },
      { score: "3 : 1", result: "W", delta: 6 },
      { score: "1 : 1", result: "R", delta: 0 },
      { score: "2 : 1", result: "W", delta: 3 },
      { score: "0 : 1", result: "P", delta: -6 },
    ];
    const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
    setLastScore(pick.score);
    setFmForm((prev) => [...prev.slice(1), pick.result]);
    setMorale((prev) => Math.min(99, Math.max(45, prev + pick.delta)));
  };

  return (
    <div className="relative mt-8 h-[560px] w-[276px] overflow-hidden rounded-[42px] border-[8px] border-[#25282a] bg-black shadow-[0_35px_90px_rgba(0,0,0,.6)]">
      <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
      <AnimatePresence mode="wait">
        {mobileApp === "eco" ? (
          <motion.div
            key="eco"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="flex h-full flex-col bg-[#f2f5ed] text-[#182019]"
          >
            <div className="shrink-0 bg-[#6f48d8] px-5 pb-4 pt-10 text-white">
              <p className="text-[10px] opacity-65">Dzień dobry, Jakub</p>
              <div className="mt-1 flex items-center justify-between">
                <h3 className="text-xl font-black">Moja lodówka</h3>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-bold">LIVE DEMO</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col overflow-hidden p-4">
              <div className="shrink-0 rounded-2xl bg-[#dff0ca] p-3.5">
                <p className="text-[9px] font-black uppercase tracking-widest text-[#55703c]">Stan produktów</p>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-3xl font-black leading-none">{fridgeItems.length}</span>
                  <span className="rounded-full bg-white/75 px-2.5 py-1 text-[8px] font-bold text-[#3a4d29]">
                    {expiringCount === 0
                      ? "Wszystko świeże"
                      : expiringCount === 1
                        ? "1 kończy się"
                        : `${expiringCount} kończą się`}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between">
                <p className="text-[9px] font-black uppercase tracking-wider text-black/45">
                  {addingProduct ? "Nowy produkt" : "Ostatnio dodane"}
                </p>
                {!addingProduct && fridgeItems.length > 0 && (
                  <span className="text-[8px] font-semibold text-black/35">Kliknij × aby zużyć</span>
                )}
              </div>

              <AnimatePresence mode="wait">
                {addingProduct ? (
                  <motion.form
                    key="add-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      addFridgeItem(newProductName, Number(newProductDays) || 5, "🥗");
                    }}
                    className="mt-2.5 flex flex-1 flex-col justify-between rounded-2xl bg-white p-3.5 shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[8px] font-black uppercase tracking-wider text-black/45">
                          Nazwa produktu
                        </label>
                        <input
                          autoFocus
                          value={newProductName}
                          onChange={(e) => setNewProductName(e.target.value)}
                          placeholder="np. Awokado"
                          maxLength={28}
                          className="mt-1 w-full rounded-lg border border-black/10 bg-[#f6f8f3] px-2.5 py-2 text-[11px] font-bold text-[#182019] outline-none focus:border-[#6f48d8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] font-black uppercase tracking-wider text-black/45">
                          Ważne przez (dni)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={newProductDays}
                          onChange={(e) => setNewProductDays(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-black/10 bg-[#f6f8f3] px-2.5 py-2 text-[11px] font-bold text-[#182019] outline-none focus:border-[#6f48d8]"
                        />
                      </div>
                      <div>
                        <p className="text-[8px] font-black uppercase tracking-wider text-black/40">Szybkie dodanie</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {quickFridgePresets.map((preset) => (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() => addFridgeItem(preset.name, preset.days, preset.icon)}
                              className="rounded-full bg-[#eee8ff] px-2 py-1 text-[9px] font-bold text-[#4f2fb0] transition hover:bg-[#6f48d8] hover:text-white"
                            >
                              {preset.icon} {preset.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingProduct(false)}
                        className="flex-1 rounded-xl border border-black/10 py-2 text-[10px] font-bold text-black/60 hover:bg-black/5"
                      >
                        Anuluj
                      </button>
                      <button
                        type="submit"
                        disabled={!newProductName.trim()}
                        className="flex-1 rounded-xl bg-[#6f48d8] py-2 text-[10px] font-black text-white transition hover:bg-[#5c39bd] disabled:opacity-40"
                      >
                        Zapisz
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="scrollbar-thin mt-2.5 flex-1 space-y-2 overflow-y-auto pr-0.5"
                  >
                    <AnimatePresence initial={false}>
                      {fridgeItems.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: -10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, x: 24, scale: 0.94 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eee8ff] text-xs">
                            {item.icon}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[10px] font-black">{item.name}</p>
                            <p className={`text-[8px] font-semibold ${item.days <= 3 ? "text-amber-600" : "text-black/45"}`}>
                              Ważne jeszcze {item.days} {item.days === 1 ? "dzień" : "dni"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFridgeItem(item.id)}
                            aria-label={`Usuń ${item.name}`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-black/30 transition hover:bg-red-50 hover:text-red-500"
                          >
                            ×
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {fridgeItems.length === 0 && (
                      <div className="rounded-xl border border-dashed border-black/15 py-8 text-center text-[10px] font-bold text-black/40">
                        Lodówka jest pusta — dodaj produkt poniżej.
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {!addingProduct && (
                <button
                  type="button"
                  onClick={() => setAddingProduct(true)}
                  className="mt-3 w-full shrink-0 rounded-xl bg-[#6f48d8] py-3 text-[10px] font-black text-white shadow-md shadow-[#6f48d8]/25 transition hover:bg-[#5e3bc2] active:scale-[0.98]"
                >
                  + Dodaj produkt
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="football"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="flex h-full flex-col bg-[#0e1726] text-white"
          >
            <div className="shrink-0 bg-gradient-to-br from-[#1a65cc] to-[#123a76] px-5 pb-4 pt-10">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-widest text-blue-100/65">Matchday</p>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-bold">{formation}</span>
              </div>
              <h3 className="mt-1 text-xl font-black">Twój klub</h3>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              {fmView === "match" ? (
                <>
                  <div className="rounded-2xl border border-white/10 bg-white/[.055] p-4 text-center">
                    <p className="text-[9px] text-white/45">
                      {lastScore ? "Wynik symulacji" : "Mecz ligowy • 20:45"}
                    </p>
                    <div className="mt-3.5 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500 text-xs font-black">WAW</span>
                      <span className="text-lg font-black text-[#78bfff]">{lastScore ?? "VS"}</span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-xs font-black">KRK</span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFmView("squad")}
                        className="flex-1 rounded-full bg-[#78bfff] py-2 text-[9px] font-black text-black transition hover:bg-white"
                      >
                        Ustaw skład
                      </button>
                      <button
                        type="button"
                        onClick={simulateMatch}
                        className="flex-1 rounded-full border border-white/15 bg-white/5 py-2 text-[9px] font-black text-white transition hover:bg-white/15"
                      >
                        Zagraj mecz
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-white/40">Forma zespołu</p>
                    <div className="mt-2.5 flex gap-2">
                      {fmForm.map((x, i) => (
                        <span
                          key={`${x}-${i}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-[9px] font-black ${
                            x === "W"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : x === "R"
                                ? "bg-yellow-500/20 text-yellow-300"
                                : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          {x}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-white/[.04] p-3">
                    <div className="flex justify-between text-[9px]">
                      <span className="text-white/45">Morale</span>
                      <span className="font-black text-emerald-300">{morale}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                        style={{ width: `${morale}%` }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-white/45">Wybierz formację</p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(["4-3-3", "4-2-3-1", "3-5-2"] as Formation[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFormation(f)}
                          className={`rounded-lg py-1.5 text-[9px] font-black transition ${
                            formation === f ? "bg-[#78bfff] text-black" : "border border-white/10 bg-white/5 text-white/60 hover:text-white"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="my-3 flex flex-1 flex-col justify-around rounded-2xl border border-emerald-400/20 bg-gradient-to-b from-emerald-950/80 to-emerald-900/40 p-3">
                    {formationRows[formation].map((count, rowIndex) => (
                      <div key={`${formation}-${rowIndex}`} className="flex justify-around">
                        {Array.from({ length: count }).map((_, dotIndex) => (
                          <span
                            key={dotIndex}
                            className={`h-3.5 w-3.5 rounded-full border border-white/50 shadow ${
                              rowIndex === formationRows[formation].length - 1 ? "bg-amber-400" : "bg-[#78bfff]"
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setFmView("match")}
                    className="w-full rounded-full bg-[#78bfff] py-2.5 text-[10px] font-black text-black transition hover:bg-white"
                  >
                    Zapisz i wróć do meczu
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [history, setHistory] = useState<string[]>(["Portfolio OS 2.0 — gotowy.", 'Wpisz "help", aby zobaczyć dostępne komendy.']);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const run = (command: string) => {
    const cmd = command.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") {
      setHistory([]);
      setInput("");
      return;
    }
    const answers: Record<string, string> = {
      help: "Komendy: about, skills, projects, kontakt, build-pc, clear",
      about: "Jakub Szewczyk — tworzę nowoczesne strony, systemy webowe i aplikacje Android.",
      skills: "Next.js · React · TypeScript · Kotlin · Spring Boot · Firebase · SQL",
      projects: "Catering System · PC Configurator · UI Form Builder · EcoFridge · Football Manager · ECU Telemetry",
      kontakt: `E-mail: ${EMAIL}`,
    };
    if (cmd === "build-pc") {
      window.location.href = "/konfigurator";
      return;
    }
    setHistory((prev) => [...prev, `jakub@portfolio:~$ ${command}`, answers[cmd] ?? `Nieznana komenda: ${cmd}. Wpisz "help".`]);
    setInput("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="modal-backdrop fixed inset-0 z-[120] flex items-end bg-black/70 p-0 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Terminal portfolio"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="modal-card terminal-scan mx-auto w-full max-w-5xl overflow-hidden rounded-t-3xl border border-white/10 bg-[#070908] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff6d67]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffca58]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#65cf79]" />
                <span className="ml-3 text-[10px] font-bold tracking-widest text-white/35">JAKUB / PORTFOLIO / CLI</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-white/45 hover:bg-white/5 hover:text-white"
                aria-label="Zamknij terminal"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="scrollbar-thin h-72 overflow-y-auto p-5 font-mono text-xs leading-6 text-[#a8e6a7] sm:p-7">
              {history.map((line, index) => (
                <p key={`${line}-${index}`} className={line.startsWith("jakub@") ? "text-[#78bfff]" : "text-[#b9c6b8]"}>
                  {line}
                </p>
              ))}
              <div ref={bottomRef} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(input);
              }}
              className="flex items-center gap-2 border-t border-white/8 px-5 py-4 font-mono text-xs"
            >
              <span className="shrink-0 text-[#c7ff4a]">jakub@portfolio:~$</span>
              <input
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-white outline-none"
                aria-label="Komenda terminala"
                autoComplete="off"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function PortfolioClient() {
  const rootRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [demo, setDemo] = useState<DemoKey>("catering");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mobileApp, setMobileApp] = useState<"eco" | "football">("eco");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [estimateKind, setEstimateKind] = useState<EstimateKind>("landing");
  const [includeCms, setIncludeCms] = useState(false);
  const [includeAi, setIncludeAi] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSending, setContactSending] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!contactSending) setContactOpen(false);
        setTerminalOpen(false);
        setMenuOpen(false);
      }
    };
    document.body.style.overflow = contactOpen || terminalOpen ? "hidden" : "";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [contactOpen, terminalOpen, contactSending]);

  const estimate = useMemo(() => {
    const base: Record<EstimateKind, { price: number; days: number; label: string }> = {
      landing: { price: 1900, days: 8, label: "Landing page / wizytówka" },
      web: { price: 3900, days: 16, label: "Dedykowana aplikacja web" },
      mobile: { price: 4900, days: 22, label: "Natywna aplikacja Android" },
    };
    const selected = base[estimateKind];
    return {
      price: selected.price + (includeCms ? 800 : 0) + (includeAi ? 1500 : 0),
      days: selected.days + (includeCms ? 3 : 0) + (includeAi ? 5 : 0),
      label: selected.label,
    };
  }, [estimateKind, includeCms, includeAi]);

  const openContact = (message: string) => {
    setFormData((prev) => ({ ...prev, message }));
    setContactOpen(true);
    setMenuOpen(false);
  };

  const handlePointer = (event: React.PointerEvent<HTMLElement>) => {
    rootRef.current?.style.setProperty("--pointer-x", `${event.clientX}px`);
    rootRef.current?.style.setProperty("--pointer-y", `${event.clientY + window.scrollY}px`);
  };

  return (
    <main ref={rootRef} onPointerMove={handlePointer} className="page-glow min-h-screen overflow-x-hidden">
      <div className="grid-lines pointer-events-none absolute inset-x-0 top-0 h-[1000px]" />

      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-white/8 bg-[#090a0b]/85 py-3 backdrop-blur-2xl" : "py-5"}`}>
        <div className="shell flex items-center justify-between">
          <a href="#start" className="group flex items-center gap-3" aria-label="Jakub Szewczyk — strona główna">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] text-sm font-black text-[#c7ff4a] transition group-hover:rotate-[-6deg] group-hover:border-[#c7ff4a]/35">
              J.
            </span>
            <span className="text-sm font-extrabold tracking-tight">Jakub Szewczyk</span>
          </a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Główna nawigacja">
            <a href="#projekty" className="text-xs font-bold text-white/55 transition hover:text-white">Projekty</a>
            <a href="#uslugi" className="text-xs font-bold text-white/55 transition hover:text-white">Usługi</a>
            <a href="#wycena" className="text-xs font-bold text-white/55 transition hover:text-white">Wycena</a>
            <a href="#proces" className="text-xs font-bold text-white/55 transition hover:text-white">Jak pracuję</a>
            <Link href="/druk-3d" className="text-xs font-bold text-[#c7ff4a] transition hover:text-white">Druk 3D & CAD</Link>
          </nav>
          <div className="hidden items-center gap-4 sm:flex">
            <span className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/45 md:flex">
              <span className="dot-live" /> Przyjmuję nowe projekty
            </span>
            <button
              type="button"
              onClick={() => openContact("Cześć Jakub! Chcę porozmawiać o stworzeniu strony lub aplikacji.")}
              className="rounded-full bg-white px-5 py-2.5 text-xs font-black text-black transition hover:bg-[#c7ff4a]"
            >
              Porozmawiajmy
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="rounded-xl border border-white/10 bg-white/[.035] p-2.5 text-white sm:hidden"
            aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="shell mt-3 rounded-2xl border border-white/10 bg-[#111315] p-4 shadow-2xl sm:hidden"
            >
              <nav className="grid gap-1" aria-label="Menu mobilne">
                {[["#projekty", "Projekty"], ["#uslugi", "Usługi"], ["#wycena", "Wycena"], ["#proces", "Jak pracuję"], ["#druk-3d", "Druk 3D & CAD"]].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-bold text-white/70 hover:bg-white/5 hover:text-white">
                    {label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => openContact("Cześć Jakub! Chcę porozmawiać o stworzeniu strony lub aplikacji.")}
                  className="mt-2 rounded-xl bg-[#c7ff4a] px-3 py-3 text-sm font-black text-black"
                >
                  Bezpłatna wycena
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <section id="start" className="relative pb-20 pt-36 sm:pb-28 sm:pt-44">
        <div className="shell grid items-center gap-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative z-10"
          >
            <div className="mb-7 flex flex-wrap items-center gap-4">
              <span className="eyebrow">Freelance web & mobile</span>
              <span className="rounded-full border border-white/10 bg-white/[.025] px-3 py-1.5 text-[10px] font-bold text-white/45">
                POLSKA • ZDALNIE
              </span>
            </div>
            <h1 className="display text-balance text-[clamp(3.35rem,7vw,7.3rem)] leading-[.86]">
              Strony, które <span className="hero-word">robią robotę.</span>
            </h1>
            <p className="text-pretty mt-7 max-w-xl text-base leading-7 text-white/58 sm:text-lg sm:leading-8">
              Projektuję nowoczesne strony i aplikacje dla cateringu, gastronomii, usług lokalnych oraz osób, które chcą wyglądać profesjonalnie w sieci — i zdobywać z niej klientów.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openContact("Cześć Jakub! Potrzebuję nowoczesnej strony. Opowiem krótko o mojej działalności:")}
                className="btn-primary"
              >
                Chcę bezpłatną wycenę <ArrowIcon className="h-4 w-4" />
              </button>
              <a href="#projekty" className="btn-secondary">Zobacz, co potrafię</a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-semibold text-white/40">
              <span className="flex items-center gap-2"><b className="text-[#c7ff4a]">✓</b> Indywidualny projekt</span>
              <span className="flex items-center gap-2"><b className="text-[#c7ff4a]">✓</b> Pełna responsywność</span>
              <span className="flex items-center gap-2"><b className="text-[#c7ff4a]">✓</b> Jasne etapy współpracy</span>
            </div>
          </motion.div>
          <BrowserConcept active={demo} setActive={setDemo} />
        </div>
      </section>

      <section className="marquee overflow-hidden border-y border-white/8 bg-white/[.018] py-5" aria-label="Technologie">
        <div className="marquee-track flex items-center gap-9 pr-9 text-[10px] font-black uppercase tracking-[.2em] text-white/35">
          {[...techStack, ...techStack].map((tech, index) => (
            <span key={`${tech}-${index}`} className="flex items-center gap-9 whitespace-nowrap">
              <span>{tech}</span>
              <span className="text-[#c7ff4a]">✦</span>
            </span>
          ))}
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="shell grid gap-10 border-b border-white/8 pb-24 lg:grid-cols-[.8fr_1.2fr] lg:items-end sm:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <span className="eyebrow">Dlaczego dobra strona?</span>
            <h2 className="display mt-6 text-balance text-4xl leading-[.95] sm:text-6xl">
              Klient ocenia firmę, zanim zdąży do niej napisać.
            </h2>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["01", "Pierwsze wrażenie", "Wygląd, który od razu mówi: ta firma zna się na rzeczy."],
              ["02", "Prosta decyzja", "Oferta ułożona tak, żeby klient wiedział, co zrobić dalej."],
              ["03", "Kontakt bez tarcia", "Telefon, formularz lub rezerwacja zawsze pod ręką."],
            ].map(([num, title, copy], i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
                className="rounded-[22px] border border-white/8 bg-white/[.025] p-5 transition hover:border-white/20 hover:bg-white/[.04]"
              >
                <span className="mono text-[10px] text-[#c7ff4a]">{num}</span>
                <h3 className="mt-8 text-sm font-black">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-white/45">{copy}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="projekty" className="pb-24 sm:pb-32">
        <div className="shell">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div>
              <span className="eyebrow">Wybrane realizacje</span>
              <h2 className="display mt-6 text-5xl leading-none sm:text-7xl">
                Nie tylko ładne.<br />Naprawdę działają.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-white/48">
              Każdy projekt pokazuje inne podejście: od systemu biznesowego po narzędzie, które użytkownik może sprawdzić sam.
            </p>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((project, index) => (
              <motion.article
                key={project.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.5, delay: (index % 2) * 0.08, ease: EASE }}
                className="project-card group flex flex-col rounded-[30px] p-3 sm:p-4"
                style={{ "--card-glow": `${project.accent}33` } as React.CSSProperties}
              >
                <ProjectVisual type={project.visual} accent={project.accent} />
                <div className="relative z-10 flex flex-1 flex-col p-4 pb-3 pt-6 sm:p-6 sm:pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[10px] font-black uppercase tracking-[.15em]" style={{ color: project.accent }}>
                      {project.type}
                    </span>
                    <span className="mono text-[9px] text-white/30">CASE / 0{index + 1}</span>
                  </div>
                  <h3 className="display mt-3 text-3xl leading-none sm:text-4xl">{project.title}</h3>
                  <p className="mt-4 max-w-xl text-sm leading-6 text-white/48">{project.description}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="tag">{tech}</span>
                    ))}
                  </div>
                  <div className="mt-auto pt-7">
                    {project.external ? (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-black text-white transition hover:gap-3"
                        aria-label={`${project.cta} — otwiera się w nowej karcie`}
                      >
                        {project.cta}
                        <ArrowIcon className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link href={project.href} className="inline-flex items-center gap-2 text-xs font-black text-white transition hover:gap-3">
                        {project.cta}
                        <ArrowIcon className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
           <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-[30px] border border-[#c7ff4a]/25 bg-white/[.025] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <span className="font-mono text-[10px] font-black uppercase tracking-[.18em] text-[#c7ff4a]">
                Hardware & CAD Lab
              </span>
              <h3 className="display mt-2 text-2xl sm:text-3xl">Projektowanie 3D i wydruki funkcjonalne</h3>
              <p className="mt-2 max-w-xl text-sm text-white/50">
                Obejrzyj moje modele 3D na żywo w przeglądarce — od części zamiennych po uchwyty warsztatowe — albo zamów własny projekt.
              </p>
            </div>
            <Link href="/druk-3d" className="btn-primary shrink-0">
              Otwórz galerię 3D <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="mobile-lab" className="border-y border-white/8 bg-[#0d0f10] py-24 sm:py-32">
        <div className="shell grid items-center gap-14 lg:grid-cols-[.85fr_1.15fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <span className="eyebrow">Aplikacje mobilne</span>
            <h2 className="display mt-6 text-balance text-5xl leading-[.94] sm:text-7xl">
              Pomysł, który mieści się w kieszeni.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/48">
              EcoFridge i Football Manager zaprojektowałem oraz wdrożyłem od podstaw. Przełącz projekt i przetestuj interaktywny podgląd — dodaj własny produkt do lodówki lub ustaw formację na mecz.
            </p>
            <div className="mt-8 flex gap-2">
              <button
                type="button"
                onClick={() => setMobileApp("eco")}
                className={`rounded-full border px-5 py-3 text-xs font-black transition ${
                  mobileApp === "eco" ? "border-[#c7ff4a]/40 bg-[#c7ff4a] text-black" : "border-white/10 text-white/45 hover:text-white"
                }`}
              >
                EcoFridge
              </button>
              <button
                type="button"
                onClick={() => setMobileApp("football")}
                className={`rounded-full border px-5 py-3 text-xs font-black transition ${
                  mobileApp === "football" ? "border-[#78bfff]/40 bg-[#78bfff] text-black" : "border-white/10 text-white/45 hover:text-white"
                }`}
              >
                Football Manager
              </button>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {(mobileApp === "eco" ? ["Kotlin", "Jetpack Compose", "Firebase"] : ["Kotlin", "REST API", "Live data"]).map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative mx-auto flex w-full max-w-xl justify-center rounded-[36px] border border-white/8 bg-white/[.025] p-7 sm:p-12"
          >
            <div className="absolute left-8 top-8 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-white/35">
              Interactive mobile lab
            </div>
            <MobileLabPhone mobileApp={mobileApp} />
          </motion.div>
        </div>
      </section>
      

      <section id="uslugi" className="py-24 sm:py-32">
        <div className="shell">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="mb-12 max-w-3xl"
          >
            <span className="eyebrow">Oferta współpracy</span>
            <h2 className="display mt-6 text-balance text-5xl leading-[.95] sm:text-7xl">
              Jedna osoba.<br />Cały cyfrowy produkt.
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/48">
              Bez przekazywania projektu między pięcioma działami. Od pomysłu i designu po kod, testy i wdrożenie.
            </p>
          </motion.div>
          <div className="divide-y divide-white/8 border-y border-white/8">
            {services.map((service, i) => (
              <motion.article
                key={service.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: EASE }}
                className="group grid gap-5 py-8 transition sm:grid-cols-[80px_1fr_1.2fr] sm:items-center sm:py-10"
              >
                <span className="mono text-xs text-[#c7ff4a]">{service.number}</span>
                <h3 className="display text-3xl transition group-hover:translate-x-2 sm:text-4xl">{service.title}</h3>
                <div>
                  <p className="text-sm leading-6 text-white/48">{service.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {service.chips.map((chip) => (
                      <span key={chip} className="tag">{chip}</span>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="wycena" className="border-y border-white/8 bg-[#0d0f10] py-24 sm:py-32">
        <div className="shell">
          <div className="mb-12 grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <span className="eyebrow">Wycena live</span>
              <h2 className="display mt-6 text-5xl leading-[.95] sm:text-7xl">Sprawdź rząd wielkości.</h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-white/48">
              To szybka orientacja, nie automatyczna oferta. Po krótkiej rozmowie przygotuję wycenę dopasowaną do Twojego pomysłu.
            </p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="grid overflow-hidden rounded-[34px] border border-white/10 bg-[#101214] lg:grid-cols-[1.15fr_.85fr]"
          >
            <div className="p-6 sm:p-10">
              <p className="mono text-[10px] font-bold uppercase tracking-[.15em] text-white/35">01 / Wybierz typ projektu</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {([
                  ["landing", "Strona / wizytówka", "dla usług i małej firmy"],
                  ["web", "Aplikacja web", "panel, portal, konfigurator"],
                  ["mobile", "Aplikacja Android", "natywna aplikacja Kotlin"],
                ] as [EstimateKind, string, string][]).map(([id, title, copy]) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setEstimateKind(id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      estimateKind === id ? "border-[#c7ff4a]/45 bg-[#c7ff4a]/8" : "border-white/8 bg-white/[.02] hover:border-white/20"
                    }`}
                  >
                    <span className={`block text-xs font-black ${estimateKind === id ? "text-[#c7ff4a]" : "text-white"}`}>{title}</span>
                    <span className="mt-2 block text-[10px] leading-4 text-white/38">{copy}</span>
                  </button>
                ))}
              </div>
              <p className="mono mt-9 text-[10px] font-bold uppercase tracking-[.15em] text-white/35">02 / Dodatkowe funkcje</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/8 bg-white/[.02] p-4 text-xs font-bold text-white/65 transition hover:border-white/20">
                  <span>Panel zarządzania CMS <small className="mt-1 block font-normal text-white/35">+ 800 zł</small></span>
                  <input type="checkbox" checked={includeCms} onChange={(e) => setIncludeCms(e.target.checked)} className="h-4 w-4 accent-[#c7ff4a]" />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/8 bg-white/[.02] p-4 text-xs font-bold text-white/65 transition hover:border-white/20">
                  <span>Integracja AI / LLM <small className="mt-1 block font-normal text-white/35">+ 1 500 zł</small></span>
                  <input type="checkbox" checked={includeAi} onChange={(e) => setIncludeAi(e.target.checked)} className="h-4 w-4 accent-[#c7ff4a]" />
                </label>
              </div>
            </div>
            <div className="flex flex-col justify-between border-t border-white/8 bg-[#c7ff4a] p-6 text-[#0c0e0b] sm:p-10 lg:border-l lg:border-t-0">
              <div>
                <p className="mono text-[10px] font-black uppercase tracking-[.15em] opacity-45">Orientacyjnie od</p>
                <motion.p
                  key={estimate.price}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="display mt-5 text-6xl leading-none sm:text-7xl"
                >
                  {estimate.price.toLocaleString("pl-PL")} zł
                </motion.p>
                <p className="mt-4 text-sm font-bold opacity-60">około {estimate.days} dni roboczych</p>
                <div className="my-8 h-px bg-black/15" />
                <p className="text-sm font-black">{estimate.label}</p>
                <p className="mt-2 text-xs leading-5 opacity-55">Projekt, kod, responsywność i przygotowanie do uruchomienia.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openContact(
                    `Cześć Jakub! Skorzystałem z kalkulatora.\n\nTyp: ${estimate.label}\nPanel CMS: ${includeCms ? "tak" : "nie"}\nIntegracja AI: ${includeAi ? "tak" : "nie"}\nOrientacyjnie: od ${estimate.price.toLocaleString("pl-PL")} zł.\n\nChcę omówić szczegóły.`
                  )
                }
                className="mt-10 flex min-h-13 items-center justify-center gap-2 rounded-full bg-black px-5 text-xs font-black text-white transition hover:scale-[1.02]"
              >
                Zapytaj o ten projekt <ArrowIcon className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="proces" className="py-24 sm:py-32">
        <div className="shell grid gap-14 lg:grid-cols-[.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <span className="eyebrow">Jak wygląda współpraca</span>
            <h2 className="display mt-6 text-5xl leading-[.95] sm:text-7xl">Prosto, jasno i bez zgadywania.</h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/48">
              Wiesz, co robimy, ile to potrwa i co dostaniesz na końcu. Na każdym etapie widzisz postęp.
            </p>
          </div>
          <div>
            {[
              ["01", "Krótka rozmowa", "Poznaję Twój biznes, odbiorców i to, jaki efekt ma dać strona."],
              ["02", "Kierunek i wycena", "Ustalam zakres, proponuję rozwiązanie i podaję jasny koszt przed startem."],
              ["03", "Projekt i budowa", "Tworzę wygląd, koduję całość i pokazuję kolejne gotowe etapy."],
              ["04", "Uruchomienie", "Testuję stronę na różnych ekranach, wdrażam i przekazuję gotowy produkt."],
            ].map(([num, title, copy], i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: EASE }}
                className="step-line relative grid grid-cols-[56px_1fr] gap-5 pb-12"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/12 bg-white/[.035] font-mono text-[10px] font-bold text-[#c7ff4a]">
                  {num}
                </span>
                <div className="pt-2">
                  <h3 className="display text-2xl">{title}</h3>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/45">{copy}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24 sm:pb-32">
        <div className="shell grid gap-12 rounded-[34px] border border-white/10 bg-white/[.025] p-6 sm:p-10 lg:grid-cols-[.7fr_1.3fr] lg:p-14">
          <div>
            <span className="eyebrow">FAQ</span>
            <h2 className="display mt-6 text-5xl leading-none">Zanim napiszesz.</h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/45">
              Najczęstsze pytania osób, które trafiają do mnie z ogłoszenia lub polecenia.
            </p>
          </div>
          <div className="divide-y divide-white/8 border-y border-white/8">
            {faqs.map((faq, index) => (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between gap-5 py-5 text-left text-sm font-black"
                >
                  <span>{faq.question}</span>
                  <span className={`text-xl font-light text-[#c7ff4a] transition ${openFaq === index ? "rotate-45" : ""}`}>+</span>
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 pr-10 text-sm leading-6 text-white/45">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-5">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="shell relative overflow-hidden rounded-[38px] bg-[#c7ff4a] p-7 text-black sm:p-14"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[50px] border-black/[.045]" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <span className="mono text-[10px] font-black uppercase tracking-[.18em] opacity-45">Masz pomysł?</span>
              <h2 className="display mt-5 max-w-4xl text-balance text-5xl leading-[.88] sm:text-7xl lg:text-8xl">
                Zróbmy stronę, której konkurencja będzie zazdrościć.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openContact("Cześć Jakub! Mam pomysł na stronę i chcę sprawdzić, co możemy z nim zrobić:")}
              className="flex min-h-16 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-black text-white transition hover:scale-[1.03]"
            >
              Opowiedz mi o pomyśle <ArrowIcon className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </section>

      <footer className="mt-5 border-t border-white/8 bg-[#060707] px-0 pb-8 pt-16">
        <div className="shell grid gap-12 border-b border-white/8 pb-14 md:grid-cols-[1.2fr_.8fr_.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] text-sm font-black text-[#c7ff4a]">J.</span>
              <span className="text-lg font-black">Jakub Szewczyk</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/42">
              Projektuję i koduję aplikacje mobilne oraz zaawansowane systemy webowe. Łączę technologię z intuicyjnym designem.
            </p>
            <div className="mt-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/40">
              <span className="dot-live" /> Przyjmuję nowe projekty
            </div>
          </div>
          <div>
            <h3 className="mono text-[10px] font-black uppercase tracking-[.18em] text-white/30">Nawigacja</h3>
            <div className="mt-5 grid gap-3 text-sm font-bold text-white/50">
              <a href="#projekty" className="hover:text-white">Portfolio</a>
              <a href="#uslugi" className="hover:text-white">Usługi</a>
              <a href="#wycena" className="hover:text-white">Wycena live</a>
              <Link href="/kreator-formularzy" className="hover:text-white">Kreator UI</Link>
              <Link href="/konfigurator" className="hover:text-white">Konfigurator PC</Link>
              <Link href="/telemetria" className="hover:text-white">Telemetria ECU</Link>
              <Link href="/druk-3d" className="hover:text-white">Druk 3D & CAD</Link>
            </div>
          </div>
          <div>
            <h3 className="mono text-[10px] font-black uppercase tracking-[.18em] text-white/30">Kontakt</h3>
            <button
              type="button"
              onClick={() => openContact("Cześć Jakub, chciałbym porozmawiać o bezpłatnej wycenie mojego pomysłu.")}
              className="mt-5 break-all text-left text-sm font-black text-[#c7ff4a] hover:underline"
            >
              {EMAIL}
            </button>
            <p className="mt-3 text-xs leading-5 text-white/38">
              Napisz, czym zajmuje się Twoja firma. Odpowiem z propozycją następnego kroku.
            </p>
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="mono mt-7 rounded-lg border border-white/10 bg-white/[.025] px-3 py-2 text-[10px] font-bold text-white/45 transition hover:border-[#c7ff4a]/30 hover:text-[#c7ff4a]"
            >
              [ Uruchom Terminal CLI ]
            </button>
          </div>
        </div>
        <div className="shell flex flex-col justify-between gap-3 pt-7 text-[10px] font-semibold text-white/25 sm:flex-row">
          <p>© 2026 Jakub Szewczyk. Wszelkie prawa zastrzeżone.</p>
          <p>Built with Next.js, TypeScript & odrobina obsesji na punkcie detali.</p>
        </div>
      </footer>

      <AnimatePresence>
        {scrolled && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-[#131516]/85 text-white shadow-2xl backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white hover:text-black"
            aria-label="Wróć na górę"
          >
            <ArrowIcon className="h-4 w-4 -rotate-90" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {contactOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="modal-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !contactSending) setContactOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="modal-card scrollbar-thin max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-[30px] border border-white/10 bg-[#121416] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <span className="eyebrow">Bezpłatna rozmowa</span>
                  <h2 id="contact-title" className="display mt-5 text-4xl">Opowiedz mi o pomyśle.</h2>
                  <p className="mt-3 text-xs leading-5 text-white/42">
                    Wiadomość trafi bezpośrednio na moją skrzynkę. Odpowiem na podany adres e-mail.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={contactSending}
                  onClick={() => setContactOpen(false)}
                  className="rounded-full border border-white/10 p-2 text-white/45 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Zamknij formularz"
                >
                  <CloseIcon />
                </button>
              </div>
              <ContactForm value={formData} onChange={setFormData} onBusyChange={setContactSending} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Terminal open={terminalOpen} onClose={() => setTerminalOpen(false)} />
    </main>
  );
}