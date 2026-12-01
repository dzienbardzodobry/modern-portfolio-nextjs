"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ContactForm from "../components/ContactForm";
import type { ProceduralKind } from "./components/ModelViewer3D";

const ModelViewer3D = dynamic(() => import("./components/ModelViewer3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0b0d0e] font-mono text-xs text-white/40">
      Ładowanie silnika 3D...
    </div>
  ),
});

type PrintProject = {
  id: string;
  code: string;
  title: string;
  category: string;
  kind: ProceduralKind;
  modelUrl?: string; // Gdy dodasz plik .glb do public/models/, wpisz np. "/models/zebatka.glb"
  summary: string;
  problemSolved: string;
  material: string;
  tolerance: string;
  infill: string;
  printTime: string;
  defaultColor: string;
  tags: string[];
};

const EASE = [0.22, 1, 0.36, 1] as const;

const filamentSwatches = [
  { name: "PETG Carbon Black", hex: "#2d3238" },
  { name: "Proto Lime", hex: "#c7ff4a" },
  { name: "PETG Orange", hex: "#ff7b47" },
  { name: "Tech Blue", hex: "#6ab8ff" },
  { name: "Silk Silver", hex: "#aeb6bf" },
];

const printProjects: PrintProject[] = [
  {
    id: "gear",
    code: "CAD / 01",
    title: "Koło zębate licznika",
    category: "Część zamienna • Motoryzacja",
    kind: "gear",
    summary: "Precyzyjna rekonstrukcja niedostępnej w sprzedaży zębatki mechanizmu zegarów, zwymiarowana suwmiarką cyfrową.",
    problemSolved: "Zamiast wymieniać cały zestaw wskaźników, uszkodzony element został odwzorowany w CAD z dokładnością do 0,05 mm i wydrukowany z odpornego na temperaturę PETG.",
    material: "PETG (odporność termiczna)",
    tolerance: "± 0,05 mm",
    infill: "100% (pełne ścianki)",
    printTime: "24 min",
    defaultColor: "#c7ff4a",
    tags: ["Inżynieria odwrotna", "CAD", "PETG", "Część mechaniczna"],
  },
  {
    id: "duct",
    code: "CAD / 02",
    title: "Kanał chłodzenia 5015",
    category: "Optymalizacja przepływu • Hardware",
    kind: "duct",
    summary: "Dwustronna dysza nadmuchu zaprojektowana pod turbinę 5015 dla równomiernego chłodzenia wydruków i mostów.",
    problemSolved: "Fabryczny nadmuch chłodził detal tylko z jednej strony. Nowa geometria kieruje strumień powietrza dokładnie pod dyszę z dwóch kierunków bez kolizji z grzałką.",
    material: "PETG Black",
    tolerance: "± 0,10 mm",
    infill: "35% Gyroid",
    printTime: "2h 15m",
    defaultColor: "#ff7b47",
    tags: ["Aerodynamika", "PETG", "Montaż bez przeróbek"],
  },
  {
    id: "adapter",
    code: "CAD / 03",
    title: "Adapter redukcyjny na wymiar",
    category: "Część użytkowa • Dom / Warsztat",
    kind: "adapter",
    summary: "Przejściówka łącząca niestandardowe średnice rur i końcówek roboczych z żebrowanym wzmocnieniem ścianek.",
    problemSolved: "Dopasowanie niekompatybilnych akcesoriów bez klejenia i taśmy — szczelne pasowanie na wcisk z fazowanymi krawędziami ułatwiającymi montaż.",
    material: "PLA+ / PETG",
    tolerance: "± 0,15 mm",
    infill: "40% + 4 obrysy",
    printTime: "1h 10m",
    defaultColor: "#6ab8ff",
    tags: ["Na wymiar", "PLA+", "Szybki prototyp"],
  },
  {
    id: "jig",
    code: "CAD / 04",
    title: "Przyrząd warsztatowy (Jig)",
    category: "Narzędzie technologiczne • Warsztat",
    kind: "jig",
    summary: "Dedykowany uchwyt pozycjonujący do precyzyjnej obróbki i polerowania sworzni na wiertarce stołowej.",
    problemSolved: "Powtarzalne, osiowe prowadzenie elementu podczas pracy — oszczędność czasu i wyższa powtarzalność niż przy obróbce z ręki.",
    material: "PETG wzmocniony",
    tolerance: "± 0,10 mm",
    infill: "60% Cubic",
    printTime: "3h 40m",
    defaultColor: "#aeb6bf",
    tags: ["Uchwyt CNC/Wiertarka", "PETG", "Prototypowanie"],
  },
];

const capabilities = [
  {
    num: "01",
    title: "Projektowanie CAD od zera",
    copy: "Masz tylko szkic na kartce, zdjęcie albo pomysł? Zamienię go w gotowy, zwymiarowany model 3D gotowy do produkcji.",
    chips: ["Modelowanie parametryczne", "Pliki STEP / STL / 3MF"],
  },
  {
    num: "02",
    title: "Inżynieria odwrotna",
    copy: "Pęknięty plastik, niedostępna zębatka lub zaślepka? Odtwarzam uszkodzone części na podstawie pomiarów i wzmacniam słabe punkty.",
    chips: ["Pomiar suwmiarką", "Wzmocnienie konstrukcji"],
  },
  {
    num: "03",
    title: "Druk techniczny i serie próbne",
    copy: "Dobieram odpowiedni materiał (PLA+, PETG, tworzywa techniczne), orientację warstw i wypełnienie pod realne obciążenia.",
    chips: ["PLA+ / PETG", "Prototypy funkcjonalne", "Krótkie serie"],
  },
];

function ArrowLeftIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M16 10H5M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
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

export default function Print3DPage() {
  const [selectedId, setSelectedId] = useState<string>(printProjects[0].id);
  const [filamentColor, setFilamentColor] = useState<string>(printProjects[0].defaultColor);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);

  const [contactOpen, setContactOpen] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const active = printProjects.find((p) => p.id === selectedId) ?? printProjects[0];

  const selectProject = (project: PrintProject) => {
    setSelectedId(project.id);
    setFilamentColor(project.defaultColor);
  };

  const openOrder = (message: string) => {
    setFormData((prev) => ({ ...prev, message }));
    setContactOpen(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !contactSending) setContactOpen(false);
    };
    document.body.style.overflow = contactOpen ? "hidden" : "";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [contactOpen, contactSending]);

  return (
    <main className="page-glow min-h-screen overflow-x-hidden bg-[#090a0b] text-white">
      <div className="grid-lines pointer-events-none absolute inset-x-0 top-0 h-[900px]" />

      {/* Nawigacja */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#090a0b]/85 py-4 backdrop-blur-2xl">
        <div className="shell flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[.03] px-4 py-2 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white"
          >
            <ArrowLeftIcon />
            Powrót do portfolio
          </Link>

          <div className="hidden items-center gap-6 sm:flex">
            <a href="#studio" className="text-xs font-bold text-white/55 transition hover:text-white">Podgląd 3D</a>
            <a href="#realizacje" className="text-xs font-bold text-white/55 transition hover:text-white">Modele</a>
            <a href="#oferta" className="text-xs font-bold text-white/55 transition hover:text-white">Zlecenia CAD</a>
          </div>

          <button
            type="button"
            onClick={() =>
              openOrder(
                "Cześć Jakub! Chcę wycenić projekt CAD / wydruk 3D.\n\nOpis elementu (wymiary, zastosowanie, materiał):"
              )
            }
            className="rounded-full bg-[#c7ff4a] px-5 py-2.5 text-xs font-black text-black transition hover:scale-[1.02]"
          >
            Wyceń wydruk / CAD
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pb-14 pt-16 sm:pb-20 sm:pt-24">
        <div className="shell">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-4xl"
          >
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="eyebrow">CAD & Druk 3D Lab</span>
              <span className="rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 font-mono text-[10px] font-bold text-white/45">
                FUSION CAD • PETG / PLA+ • PROTOTYPY
              </span>
            </div>
            <h1 className="display text-balance text-[clamp(2.8rem,6.5vw,6.2rem)] leading-[.9]">
              Od pomiaru do <span className="hero-word">gotowej części.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
              Projektuję funkcjonalne elementy mechaniczne, części zamienne i prototypy użytkowe. Obróć wybrane modele na żywo w przeglądarce poniżej albo zleć zaprojektowanie i wydrukowanie własnej części.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interaktywne Studio 3D */}
      <section id="studio" className="pb-20 sm:pb-28">
        <div className="shell">
          <div className="grid overflow-hidden rounded-[34px] border border-white/10 bg-[#101214] lg:grid-cols-[1.25fr_.75fr]">
            {/* Lewa kolumna — Canvas 3D */}
            <div className="relative flex min-h-[430px] flex-col bg-[#0b0d0e] sm:min-h-[540px]">
              {/* Pasek narzędzi CAD u góry */}
              <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#c7ff4a]" />
                  <span className="font-mono text-[10px] font-bold tracking-widest text-white/75">
                    {active.code} — {active.title.toUpperCase()}
                  </span>
                </div>

                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWireframe((v) => !v)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold transition backdrop-blur-md ${
                      wireframe
                        ? "border-[#c7ff4a] bg-[#c7ff4a] text-black"
                        : "border-white/12 bg-black/65 text-white/65 hover:text-white"
                    }`}
                  >
                    {wireframe ? "SIATKA: ON" : "SIATKA CAD"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold transition backdrop-blur-md ${
                      autoRotate
                        ? "border-white/25 bg-white/10 text-white"
                        : "border-white/12 bg-black/65 text-white/50 hover:text-white"
                    }`}
                  >
                    {autoRotate ? "OBRÓT: ON" : "OBRÓT: OFF"}
                  </button>
                </div>
              </div>

              {/* Scena Three.js */}
              <div className="h-[430px] w-full sm:h-[540px]">
                <ModelViewer3D
                  kind={active.kind}
                  modelUrl={active.modelUrl}
                  color={filamentColor}
                  wireframe={wireframe}
                  autoRotate={autoRotate}
                />
              </div>

              {/* Dolny pasek wyboru koloru filamentu */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-black/70 px-3 py-1.5 backdrop-blur-md">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/45">
                    Filament:
                  </span>
                  {filamentSwatches.map((swatch) => (
                    <button
                      key={swatch.name}
                      type="button"
                      title={swatch.name}
                      aria-label={swatch.name}
                      onClick={() => setFilamentColor(swatch.hex)}
                      className={`h-4 w-4 rounded-full border transition ${
                        filamentColor === swatch.hex ? "scale-125 border-white" : "border-white/25 opacity-75 hover:opacity-100"
                      }`}
                      style={{ background: swatch.hex }}
                    />
                  ))}
                </div>
                <span className="rounded-full border border-white/10 bg-black/65 px-3 py-1.5 font-mono text-[9px] text-white/45 backdrop-blur-md">
                  Przeciągnij, aby obrócić • Scroll = zoom
                </span>
              </div>
            </div>

            {/* Prawa kolumna — Karta techniczna aktywnego modelu */}
            <div className="flex flex-col justify-between border-t border-white/8 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <span className="font-mono text-[10px] font-black uppercase tracking-[.18em] text-[#c7ff4a]">
                  {active.category}
                </span>
                <h2 className="display mt-3 text-3xl leading-none sm:text-4xl">{active.title}</h2>
                <p className="mt-4 text-sm leading-6 text-white/60">{active.summary}</p>

                <div className="mt-5 rounded-2xl border border-white/8 bg-white/[.025] p-4">
                  <p className="font-mono text-[9px] font-black uppercase tracking-widest text-white/40">
                    Do czego służy / rozwiązany problem
                  </p>
                  <p className="mt-2 text-xs leading-6 text-white/70">{active.problemSolved}</p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {[
                    ["Materiał", active.material],
                    ["Tolerancja", active.tolerance],
                    ["Wypełnienie", active.infill],
                    ["Czas druku", active.printTime],
                  ].map(([label, val]) => (
                    <div key={label} className="rounded-xl border border-white/8 bg-black/25 p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">{label}</p>
                      <p className="mt-1 text-xs font-black text-white/85">{val}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {active.tags.map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  openOrder(
                    `Cześć Jakub! Interesuje mnie projekt podobny do: ${active.title} (${active.material}).\n\nOpowiem krótko, czego potrzebuję:`
                  )
                }
                className="btn-primary mt-8 w-full"
              >
                Chcę podobny projekt / wydruk <ArrowRightIcon />
              </button>
            </div>
          </div>

          {/* Wybór modelu (mini-katalog pod viewerem) */}
          <div id="realizacje" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {printProjects.map((project) => {
              const isSelected = project.id === active.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => selectProject(project)}
                  className={`group rounded-2xl border p-5 text-left transition ${
                    isSelected
                      ? "border-[#c7ff4a]/60 bg-[#c7ff4a]/10"
                      : "border-white/8 bg-white/[.025] hover:border-white/25 hover:bg-white/[.04]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-[10px] font-bold ${isSelected ? "text-[#c7ff4a]" : "text-white/40"}`}>
                      {project.code}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: project.defaultColor }}
                    />
                  </div>
                  <h3 className="mt-3 text-base font-black text-white">{project.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/45">{project.summary}</p>
                  <p className="mt-4 font-mono text-[10px] font-bold text-white/60">
                    {isSelected ? "● Podgląd aktywny" : "Kliknij, aby obejrzeć w 3D →"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Oferta: mogę zaprojektować i wydrukować dla Ciebie */}
      <section id="oferta" className="border-y border-white/8 bg-[#0d0f10] py-20 sm:py-28">
        <div className="shell">
          <div className="mb-12 max-w-3xl">
            <span className="eyebrow">Projektowanie i wydruk na zlecenie</span>
            <h2 className="display mt-5 text-balance text-4xl leading-[.95] sm:text-6xl">
              Nie masz pliku 3D?<br />Zaprojektuję go za Ciebie.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/50">
              Wystarczy uszkodzona część, odręczny rysunek z wymiarami albo opis problemu. Przygotuję model CAD, wyślę podgląd do akceptacji i wydrukuję gotowy detal.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {capabilities.map((item) => (
              <div
                key={item.num}
                className="flex flex-col justify-between rounded-[26px] border border-white/8 bg-white/[.025] p-6 transition hover:border-white/20"
              >
                <div>
                  <span className="mono text-xs text-[#c7ff4a]">{item.num}</span>
                  <h3 className="display mt-5 text-2xl">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/50">{item.copy}</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {item.chips.map((chip) => (
                    <span key={chip} className="tag">{chip}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="shell relative overflow-hidden rounded-[36px] bg-[#c7ff4a] p-7 text-black sm:p-14">
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <span className="mono text-[10px] font-black uppercase tracking-[.18em] opacity-50">
                Masz część do odtworzenia lub własny pomysł?
              </span>
              <h2 className="display mt-4 max-w-3xl text-balance text-4xl leading-[.9] sm:text-6xl">
                Opisz detal — wycenię projekt i wydruk.
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                openOrder(
                  "Cześć Jakub! Potrzebuję projektu CAD / wydruku 3D.\n\nCo to za element i jakie ma wymiary:\nCzy mam już plik STL/STEP: nie / tak"
                )
              }
              className="flex min-h-14 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-black text-white transition hover:scale-[1.03]"
            >
              Wyślij zapytanie o wydruk <ArrowRightIcon />
            </button>
          </div>
        </div>
      </section>

      {/* Modal formularza (ten sam bezpieczny ContactForm z Turnstile + Redis + Gmail) */}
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
            aria-labelledby="contact-3d-title"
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
                  <span className="eyebrow">Wycena CAD / Druk 3D</span>
                  <h2 id="contact-3d-title" className="display mt-5 text-4xl">Opowiedz o detalu.</h2>
                  <p className="mt-3 text-xs leading-5 text-white/42">
                    Wiadomość trafi bezpośrednio na moją skrzynkę. Odpowiem z wyceną projektu i druku.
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
    </main>
  );
}