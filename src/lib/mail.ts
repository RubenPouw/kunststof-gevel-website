import net from "node:net";
import tls from "node:tls";

import { site } from "@/lib/site";

export type LeadAttachment = {
  filename: string;
  contentType: string;
  content: Buffer;
};

export type LeadEmail = {
  subject: string;
  text: string;
  replyTo?: string;
  /** Defaults to LEAD_EMAIL_TO. Set this for the customer confirmation. */
  to?: string;
  attachments?: LeadAttachment[];
};

export type LeadEmailResult =
  | { ok: true; skipped: false; provider: string }
  | { ok: true; skipped: true }
  | { ok: false; error: string };

type Provider = "resend" | "mailersend" | "smtp";

function providerName(value: string | undefined): Provider | "auto" | "invalid" {
  const name = value?.trim().toLowerCase() || "smtp";
  if (name === "auto" || name === "resend" || name === "mailersend" || name === "smtp") return name;
  return "invalid";
}

/** Operationeel postvak als de env leeg is. Het publieke adres op de site is site.email. */
const MAILBOX_FALLBACK = "info@kunststof-gevel.nl";

function fromAddress() {
  return process.env.LEAD_EMAIL_FROM?.trim() || MAILBOX_FALLBACK;
}

function toAddress() {
  return process.env.LEAD_EMAIL_TO?.trim() || MAILBOX_FALLBACK;
}

function smtpHost() {
  return process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
}

function smtpUser() {
  return process.env.SMTP_USER?.trim() || MAILBOX_FALLBACK;
}

function smtpPort() {
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  return Number.isFinite(port) && port > 0 ? port : 587;
}

/** SMTP_SECURE=true is implicit TLS (Gmail port 465). Unset follows the port: 465 on, otherwise STARTTLS. */
export function smtpSecure() {
  const raw = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return smtpPort() === 465;
}

function providerReady(provider: Provider) {
  if (provider === "resend") return Boolean(process.env.RESEND_API_KEY?.trim());
  if (provider === "mailersend") return Boolean(process.env.MAILERSEND_API_KEY?.trim());
  return Boolean(process.env.SMTP_PASS?.trim() && fromAddress() && smtpUser() && smtpHost());
}

function detectProvider(): Provider | null {
  const explicit = providerName(process.env.LEAD_EMAIL_PROVIDER);
  if (explicit === "invalid") return null;
  if (explicit !== "auto") return explicit;
  if (providerReady("smtp")) return "smtp";
  if (providerReady("resend")) return "resend";
  if (providerReady("mailersend")) return "mailersend";
  return null;
}

/** Env names that still block sending. Empty when the chosen provider is ready. */
export function missingMailEnv(): string[] {
  const explicit = providerName(process.env.LEAD_EMAIL_PROVIDER);
  if (explicit === "invalid") return ["LEAD_EMAIL_PROVIDER"];
  if (explicit === "resend") return process.env.RESEND_API_KEY?.trim() ? [] : ["RESEND_API_KEY"];
  if (explicit === "mailersend") return process.env.MAILERSEND_API_KEY?.trim() ? [] : ["MAILERSEND_API_KEY"];
  if (explicit === "smtp") return process.env.SMTP_PASS?.trim() ? [] : ["SMTP_PASS"];
  if (providerReady("smtp") || providerReady("resend") || providerReady("mailersend")) return [];
  return ["SMTP_PASS"];
}

/**
 * Gmail SMTP is the default. The names Render sets are SMTP_HOST, SMTP_PORT,
 * SMTP_SECURE, SMTP_USER and SMTP_PASS. LEAD_EMAIL_FROM and LEAD_EMAIL_TO
 * fall back to the operational mailbox when they are empty. The public address stays site.email.
 */
export function leadMailPlan() {
  const provider = detectProvider();
  return {
    provider,
    from: fromAddress(),
    to: toAddress(),
    host: smtpHost(),
    port: smtpPort(),
    secure: smtpSecure(),
    user: smtpUser(),
    ready: provider ? providerReady(provider) : false,
  };
}

async function sendResend(message: LeadEmail, from: string, to: string): Promise<LeadEmailResult> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: message.subject,
      text: message.text,
      reply_to: message.replyTo || undefined,
      attachments: message.attachments?.map((file) => ({
        filename: file.filename,
        content: file.content.toString("base64"),
        content_type: file.contentType,
      })),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    return { ok: false, error: `Resend HTTP ${response.status}` };
  }
  return { ok: true, skipped: false, provider: "resend" };
}

async function sendMailerSend(message: LeadEmail, from: string, to: string): Promise<LeadEmailResult> {
  const response = await fetch("https://api.mailersend.com/v1/email", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MAILERSEND_API_KEY?.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: { email: from, name: site.name },
      to: [{ email: to }],
      subject: message.subject,
      text: message.text,
      reply_to: message.replyTo ? { email: message.replyTo } : undefined,
      attachments: message.attachments?.map((file) => ({
        filename: file.filename,
        content: file.content.toString("base64"),
        disposition: "attachment",
      })),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok && response.status !== 202) {
    return { ok: false, error: `MailerSend HTTP ${response.status}` };
  }
  return { ok: true, skipped: false, provider: "mailersend" };
}

function smtpCommand(socket: net.Socket | tls.TLSSocket, command: string) {
  return new Promise<string>((resolve, reject) => {
    let buffer = "";
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("SMTP timeout"));
    }, 10000);

    function onData(chunk: Buffer) {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/).filter(Boolean);
      const last = lines[lines.length - 1] ?? "";
      if (/^\d{3} /.test(last)) {
        cleanup();
        const code = Number(last.slice(0, 3));
        if (code >= 400) reject(new Error(`SMTP ${last}`));
        else resolve(buffer);
      }
    }

    function onError(error: Error) {
      cleanup();
      reject(error);
    }

    function cleanup() {
      clearTimeout(timer);
      socket.off("data", onData);
      socket.off("error", onError);
    }

    socket.on("data", onData);
    socket.on("error", onError);
    if (command) socket.write(`${command}\r\n`);
  });
}

function wrapBase64(value: string) {
  return value.replace(/.{1,76}/g, "$&\r\n").trim();
}

export function smtpPayload(message: LeadEmail, from: string, to: string) {
  const subject = message.subject.replace(/[\r\n]+/g, " ");
  const headers = [
    `From: ${site.name} <${from}>`,
    `To: ${to}`,
    message.replyTo ? `Reply-To: ${message.replyTo}` : "",
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
  ].filter(Boolean);
  const attachments = message.attachments ?? [];
  if (!attachments.length) {
    return [...headers, "Content-Type: text/plain; charset=utf-8", "", message.text.replace(/^\./gm, "..")].join("\r\n");
  }
  const boundary = `kg-${Date.now().toString(36)}`;
  const parts = [
    ...headers,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    message.text.replace(/^\./gm, ".."),
  ];
  for (const file of attachments) {
    parts.push(
      `--${boundary}`,
      `Content-Type: ${file.contentType || "application/octet-stream"}; name="${file.filename}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${file.filename}"`,
      "",
      wrapBase64(file.content.toString("base64")),
    );
  }
  parts.push(`--${boundary}--`);
  return parts.join("\r\n");
}

function logSmtpFailure(host: string, port: number, secure: boolean, detail: string) {
  console.error(
    `[smtp] verzenden mislukt naar ${host}:${port} (SMTP_SECURE=${secure}). ${detail}. Render free kan uitgaande SMTP-poorten 465 en 587 blokkeren.`,
  );
}

async function sendSmtp(message: LeadEmail, from: string, to: string): Promise<LeadEmailResult> {
  const host = smtpHost();
  const port = smtpPort();
  const user = smtpUser();
  const pass = process.env.SMTP_PASS?.trim() ?? "";
  const secure = smtpSecure();

  let socket: net.Socket | tls.TLSSocket;
  try {
    socket = await new Promise<net.Socket | tls.TLSSocket>((resolve, reject) => {
      const next = secure
        ? tls.connect({ host, port, servername: host }, () => resolve(next))
        : net.connect({ host, port }, () => resolve(next));
      next.once("error", reject);
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "SMTP verbinding mislukt";
    logSmtpFailure(host, port, secure, detail);
    return { ok: false, error: detail.slice(0, 180) };
  }

  try {
    await smtpCommand(socket, "");
    await smtpCommand(socket, "EHLO kunststof-gevel.nl");
    let channel: net.Socket | tls.TLSSocket = socket;
    if (!secure) {
      await smtpCommand(socket, "STARTTLS");
      channel = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const upgraded = tls.connect({ socket, servername: host }, () => resolve(upgraded));
        upgraded.once("error", reject);
      });
      await smtpCommand(channel, "EHLO kunststof-gevel.nl");
    }
    await smtpCommand(channel, "AUTH LOGIN");
    await smtpCommand(channel, Buffer.from(user).toString("base64"));
    await smtpCommand(channel, Buffer.from(pass).toString("base64"));
    await smtpCommand(channel, `MAIL FROM:<${from}>`);
    await smtpCommand(channel, `RCPT TO:<${to}>`);
    await smtpCommand(channel, "DATA");
    await smtpCommand(channel, `${smtpPayload(message, from, to)}\r\n.`);
    await smtpCommand(channel, "QUIT");
    channel.end();
    return { ok: true, skipped: false, provider: "smtp" };
  } catch (error) {
    socket.destroy();
    const detail = error instanceof Error ? error.message : "SMTP mislukt";
    logSmtpFailure(host, port, secure, detail);
    return { ok: false, error: detail.slice(0, 180) };
  }
}

/**
 * Sends a lead notification. Skips only when no provider is configured.
 * A named provider with missing keys is an error, so the form does not pretend it was sent.
 */
export async function sendLeadEmail(message: LeadEmail): Promise<LeadEmailResult> {
  const explicit = providerName(process.env.LEAD_EMAIL_PROVIDER);
  if (explicit === "invalid") {
    return { ok: false, error: "LEAD_EMAIL_PROVIDER is onbekend." };
  }

  const provider = detectProvider();
  if (!provider) return { ok: true, skipped: true };
  if (!providerReady(provider)) {
    return { ok: false, error: `E-mailprovider ${provider} is niet compleet ingesteld.` };
  }

  const from = fromAddress();
  const to = message.to?.trim() || toAddress();
  try {
    if (provider === "resend") return await sendResend(message, from, to);
    if (provider === "mailersend") return await sendMailerSend(message, from, to);
    return await sendSmtp(message, from, to);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "e-mail mislukt";
    return { ok: false, error: detail.slice(0, 180) };
  }
}
