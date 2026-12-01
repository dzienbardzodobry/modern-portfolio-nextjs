import nodemailer from "nodemailer";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

// The browser cannot choose the recipient, sender, subject or mail headers.
const RECIPIENT = "jszkontakt495@gmail.com";
const BODY_LIMIT = 32768;
const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;
const SINGLE_LINE_CONTROLS = /[\u0000-\u001f\u007f]/;
const BODY_CONTROLS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

class ContactError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) {
    super(message);
  }
}

function reply(status: number, body: object, retryAfter?: number) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
    },
  });
}

function config() {
  const originValue = process.env.CONTACT_ALLOWED_ORIGINS?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const user = process.env.GMAIL_USER?.trim();
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  const missing = [
    !originValue && "CONTACT_ALLOWED_ORIGINS",
    !secret && "TURNSTILE_SECRET_KEY",
    !user && "GMAIL_USER",
    !password && "GMAIL_APP_PASSWORD",
    !redisUrl && "UPSTASH_REDIS_REST_URL",
    !redisToken && "UPSTASH_REDIS_REST_TOKEN",
  ].filter(Boolean);

  if (missing.length > 0) {
    console.error("[contact:config] Brakujace zmienne:", missing.join(", "));
    throw new ContactError(503, "Formularz jest chwilowo niedostępny. Napisz bezpośrednio: jszkontakt495@gmail.com.");
  }

let origins: string[];
  try {
    const parseUrl = (name: string, raw: string) => {
      try {
        return new URL(raw);
      } catch {
        throw new Error(`${name} nie jest poprawnym URL (poczatek: "${raw.slice(0, 15)}")`);
      }
    };

    origins = originValue!.split(",").map((value) => {
      const trimmed = value.trim();
      const url = parseUrl("CONTACT_ALLOWED_ORIGINS", trimmed);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
        throw new Error(`Nieprawidlowy CONTACT_ALLOWED_ORIGINS: ${trimmed}`);
      }
      if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
        throw new Error(`CONTACT_ALLOWED_ORIGINS wymaga https:// (jest ${url.protocol})`);
      }
      return url.origin;
    });

    if (!EMAIL_PATTERN.test(user!) || user!.length > 254) {
      throw new Error("Nieprawidlowy format GMAIL_USER");
    }
    if (parseUrl("UPSTASH_REDIS_REST_URL", redisUrl!).protocol !== "https:") {
      throw new Error("UPSTASH_REDIS_REST_URL musi zaczynac sie od https://");
    }
    if (process.env.NODE_ENV === "production" && /^(1x|2x|3x)0000000000000000000000000000000AA$/.test(secret!)) {
      throw new Error("TURNSTILE_SECRET_KEY to klucz testowy Cloudflare");
    }
  } catch (err) {
    console.error("[contact:config] Blad walidacji:", err instanceof Error ? err.message : "Nieznany blad");
    throw new ContactError(503, "Formularz jest chwilowo niedostępny. Napisz bezpośrednio: jszkontakt495@gmail.com.");
  }

  return {
    origins,
    secret: secret!,
    user: user!,
    password: password!,
    redisUrl: redisUrl!,
    redisToken: redisToken!,
  };
}

type Config = ReturnType<typeof config>;
let limiters: ReturnType<typeof makeLimiters> | undefined;

function makeLimiters(settings: Config) {
  const redis = new Redis({
    url: settings.redisUrl,
    token: settings.redisToken,
    retry: { retries: 0 },
    signal: () => AbortSignal.timeout(4000),
  });
  const common = { redis, analytics: false, timeout: 4500, ephemeralCache: false as const };
  return {
    attempts: new Ratelimit({ ...common, prefix: "portfolio:contact:attempt", limiter: Ratelimit.fixedWindow(60, "1 m") }),
    ip: new Ratelimit({ ...common, prefix: "portfolio:contact:ip", limiter: Ratelimit.fixedWindow(5, "15 m") }),
    email: new Ratelimit({ ...common, prefix: "portfolio:contact:email", limiter: Ratelimit.fixedWindow(3, "15 m") }),
    total: new Ratelimit({ ...common, prefix: "portfolio:contact:total", limiter: Ratelimit.fixedWindow(30, "1 h") }),
  };
}

async function checkLimit(limiter: Ratelimit, key: string) {
  const result = await limiter.limit(key);
  if (result.reason === "timeout") {
    throw new ContactError(503, "Weryfikacja zgłoszenia jest chwilowo niedostępna. Spróbuj ponownie później.");
  }
  await result.pending;
  if (!result.success) {
    const seconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
    throw new ContactError(429, `Osiągnięto limit zgłoszeń. Spróbuj ponownie za około ${Math.ceil(seconds / 60)} min.`, seconds);
  }
}

async function readBody(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new ContactError(415, "Nieprawidłowy format formularza.");
  }
  if (Number(request.headers.get("content-length")) > BODY_LIMIT) {
    throw new ContactError(413, "Wiadomość jest zbyt długa.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ContactError(400, "Brak danych formularza.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > BODY_LIMIT) {
        await reader.cancel();
        throw new ContactError(413, "Wiadomość jest zbyt długa.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ContactError(400, "Nieprawidłowe dane formularza.");
  }
}

function validate(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ContactError(400, "Nieprawidłowe dane formularza.");
  }
  const data = body as Record<string, unknown>;
  if (typeof data.website !== "string" || data.website !== "") {
    throw new ContactError(400, "Nie można wysłać tego formularza.");
  }
  if (typeof data.name !== "string" || typeof data.email !== "string" || typeof data.message !== "string" || typeof data.token !== "string") {
    throw new ContactError(400, "Uzupełnij wszystkie pola formularza.");
  }
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  if (name.length < 2 || name.length > 120 || SINGLE_LINE_CONTROLS.test(data.name)) {
    throw new ContactError(400, "Imię lub nazwa firmy musi mieć od 2 do 120 znaków.");
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email) || SINGLE_LINE_CONTROLS.test(data.email)) {
    throw new ContactError(400, "Podaj poprawny adres e-mail.");
  }
  if (message.length < 10 || message.length > 6000 || BODY_CONTROLS.test(message)) {
    throw new ContactError(400, "Opis projektu musi mieć od 10 do 6000 znaków.");
  }
  if (!data.token || data.token.length > 2048) {
    throw new ContactError(400, "Wykonaj weryfikację antyspamową.");
  }
  return { name, email, message, token: data.token };
}

export async function POST(request: Request) {
  try {
    const settings = config();
    const origin = request.headers.get("origin");
    if (!origin || !settings.origins.includes(origin) || request.headers.get("sec-fetch-site") === "cross-site") {
      throw new ContactError(403, "Wyślij formularz bezpośrednio ze strony portfolio.");
    }
    const data = validate(await readBody(request));
    limiters ??= makeLimiters(settings);
    await checkLimit(limiters.attempts, "all");

    const ipHeader = process.env.CONTACT_TRUSTED_IP_HEADER?.trim();
    const ip = ipHeader ? request.headers.get(ipHeader)?.trim() : undefined;
    const hash = (value: string) => createHmac("sha256", settings.secret).update(value).digest("hex");
    if (ipHeader) {
      if (!ip || !isIP(ip)) {
        console.error("[contact:ip] Brak lub nieprawidlowy naglowek IP:", ipHeader);
        throw new ContactError(503, "Nie udało się zweryfikować zgłoszenia. Spróbuj ponownie później.");
      }
      await checkLimit(limiters.ip, hash(ip));
    }

    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: settings.secret, response: data.token }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!verification.ok) {
      throw new ContactError(503, "Weryfikacja antyspamowa jest chwilowo niedostępna.");
    }
    const challenge: { success?: boolean; hostname?: string; action?: string } = await verification.json();
    if (challenge.success !== true || challenge.hostname !== new URL(origin).hostname || challenge.action !== "contact") {
      throw new ContactError(403, "Weryfikacja antyspamowa nie powiodła się lub wygasła. Spróbuj ponownie.");
    }

    await checkLimit(limiters.email, hash(data.email.toLowerCase()));
    await checkLimit(limiters.total, "all");

    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: settings.user, pass: settings.password },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 15000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    try {
      const result = await transport.sendMail({
        from: { name: "Portfolio — formularz kontaktowy", address: settings.user },
        to: RECIPIENT,
        replyTo: { name: data.name, address: data.email },
        subject: "Nowe zapytanie o projekt — portfolio",
        text: `Nowe zapytanie z portfolio\n\nImię / firma: ${data.name}\nAdres e-mail: ${data.email}\n\nOpis projektu:\n${data.message}`,
      });
      if (!result.accepted.some((address: any) => String(address).toLowerCase() === RECIPIENT)) {
        throw new Error("Recipient rejected");
      }
    } finally {
      transport.close();
    }
    return reply(200, { ok: true });
  } catch (error) {
    if (error instanceof ContactError) {
      return reply(error.status, { ok: false, error: error.message }, error.retryAfter);
    }
    const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code) : undefined;
    console.error("[contact] Provider operation failed:", error instanceof Error ? error.name : "UnknownError", code ?? "");
    return reply(503, { ok: false, error: "Nie udało się potwierdzić wysyłki. Spróbuj ponownie później lub napisz na jszkontakt495@gmail.com." });
  }
}