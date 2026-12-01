"use client";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";

type ContactData = { name: string; email: string; message: string };

export default function ContactForm({
  value,
  onChange,
  onBusyChange,
}: {
  value: ContactData;
  onChange: Dispatch<SetStateAction<ContactData>>;
  onBusyChange: Dispatch<SetStateAction<boolean>>;
}) {
  const widget = useRef<TurnstileInstance>(null);
  const inFlight = useRef(false);
  const [token, setToken] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const busy = status === "sending";
  const fieldClass =
    "w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-[#c7ff4a]/45";

  useEffect(() => {
    if (!siteKey || token || status === "success") return;
    const timer = window.setTimeout(
      () => setCaptchaError("Weryfikacja trwa zbyt długo. Sprawdź połączenie lub odśwież stronę."),
      30000
    );
    return () => window.clearTimeout(timer);
  }, [siteKey, token, status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || status === "success") return;
    if (!token || !siteKey) {
      setError("Poczekaj na zakończenie weryfikacji antyspamowej.");
      setStatus("error");
      return;
    }

    inFlight.current = true;
    onBusyChange(true);
    setStatus("sending");
    setError("");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 65000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...value, website, token }),
        signal: controller.signal,
      });
      const result: { ok?: boolean; error?: string } | null = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        throw new Error(result?.error || "Nie udało się potwierdzić wysyłki. Spróbuj ponownie za chwilę.");
      }
      setStatus("success");
      onChange({ name: "", email: "", message: "" });
      setWebsite("");
    } catch (cause) {
      setStatus("error");
      setError(
        cause instanceof Error && cause.name !== "AbortError" && cause.name !== "TypeError"
          ? cause.message
          : "Nie udało się potwierdzić wysyłki. Sprawdź połączenie i odczekaj chwilę przed ponowną próbą."
      );
    } finally {
      window.clearTimeout(timer);
      setToken("");
      widget.current?.reset();
      inFlight.current = false;
      onBusyChange(false);
    }
  }

  if (status === "success") {
    return (
      <div className="mt-7 rounded-2xl border border-[#c7ff4a]/30 bg-[#c7ff4a]/10 p-5" role="status" aria-live="polite">
        <p className="text-lg font-black text-[#c7ff4a]">Dziękuję! Wiadomość została wysłana.</p>
        <p className="mt-2 text-sm leading-6 text-white/65">Odpowiem na podany adres e-mail.</p>
        <button
          type="button"
          onClick={() => {
            setError("");
            setCaptchaError("");
            setStatus("idle");
          }}
          className="mt-5 text-xs font-bold text-[#c7ff4a] underline"
        >
          Wyślij kolejne zapytanie
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative mt-7 space-y-4" aria-busy={busy}>
      <fieldset disabled={busy} className="min-w-0 space-y-4 border-0 p-0 disabled:opacity-60">
        <label className="block">
          <span className="mb-2 block text-[10px] font-black uppercase tracking-widest text-white/38">
            Imię lub firma
          </span>
          <input
            required
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            value={value.name}
            onChange={(e) => onChange((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="np. Anna / Dobry Catering"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[10px] font-black uppercase tracking-widest text-white/38">
            Adres e-mail
          </span>
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={value.email}
            onChange={(e) => onChange((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="kontakt@twojafirma.pl"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[10px] font-black uppercase tracking-widest text-white/38">
            Kilka słów o projekcie
          </span>
          <textarea
            required
            name="message"
            rows={6}
            minLength={10}
            maxLength={6000}
            value={value.message}
            onChange={(e) => onChange((prev) => ({ ...prev, message: e.target.value }))}
            className={`${fieldClass} resize-none leading-6`}
          />
        </label>
        <div
          aria-hidden="true"
          style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}
        >
          <label>
            Twoja strona — pozostaw puste
            <input
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              maxLength={200}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>
      </fieldset>

    {siteKey ? (
            <div className="w-full overflow-hidden rounded-xl">
            <Turnstile
                ref={widget}
                siteKey={siteKey}
                className="w-full"
                options={{
                action: "contact",
                theme: "dark",
                language: "pl",
                size: "flexible",
                refreshExpired: "auto",
                }}
                scriptOptions={{
                onError: () => setCaptchaError("Nie udało się wczytać weryfikacji. Sprawdź połączenie lub odśwież stronę."),
                }}
                onSuccess={(nextToken) => {
                setToken(nextToken);
                setCaptchaError("");
                }}
                onExpire={() => setToken("")}
                onTimeout={() => {
                setToken("");
                setCaptchaError("Weryfikacja wygasła. Spróbuj ponownie.");
                }}
                onError={() => {
                setToken("");
                setCaptchaError("Nie udało się uruchomić weryfikacji. Sprawdź połączenie lub odśwież stronę.");
                }}
                onUnsupported={() => {
                setToken("");
                setCaptchaError("Ta przeglądarka nie obsługuje weryfikacji. Spróbuj w innej przeglądarce.");
                }}
            />
            </div>
        ) : (
        <p role="alert" className="text-sm text-amber-200">
          Formularz jest chwilowo niedostępny. Napisz bezpośrednio: jszkontakt495@gmail.com
        </p>
      )}

      {captchaError && (
        <p role="alert" className="text-xs leading-5 text-amber-200">
          {captchaError}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-red-400/25 bg-red-400/10 p-3 text-sm leading-5 text-red-200">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || !token || !siteKey}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
        style={{ pointerEvents: busy ? "none" : undefined }}
      >
        {busy ? "Wysyłanie…" : "Wyślij wiadomość"}
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M4 10h11M11 5l5 5-5 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <p className="text-[11px] leading-5 text-white/40">
        Twój adres e-mail posłuży do odpowiedzi na to zapytanie.
      </p>
    </form>
  );
}