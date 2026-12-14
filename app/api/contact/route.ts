import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ContactFormPayload = {
  name: string;
  email: string;
  phone: string;
  organization?: string;
  service: string;
  preferredDate?: string;
  participants?: string;
  message: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildTextBody(form: ContactFormPayload) {
  const lines = [
    "New contact form submission",
    "",
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    `Phone: ${form.phone}`,
    `Organization: ${form.organization?.trim() || "N/A"}`,
    `Service Required: ${form.service}`,
  ];
  if (form.preferredDate?.trim()) lines.push(`Preferred Date: ${form.preferredDate}`);
  if (form.participants?.trim()) lines.push(`No. of Participants: ${form.participants}`);
  lines.push("", "Message:", form.message);
  return lines.join("\n");
}

function buildHtmlBody(form: ContactFormPayload) {
  const rows: [string, string][] = [
    ["Name", form.name],
    ["Email", form.email],
    ["Phone", form.phone],
    ["Organization", form.organization?.trim() || "N/A"],
    ["Service Required", form.service],
  ];
  if (form.preferredDate?.trim()) rows.push(["Preferred Date", form.preferredDate]);
  if (form.participants?.trim()) rows.push(["No. of Participants", form.participants]);

  return `
    <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
      <h2 style="margin: 0 0 16px; color: #0f172a;">New Contact Form Submission</h2>
      <table cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%; max-width: 640px;">
        ${rows
          .map(
            ([label, value]) => `
              <tr>
                <td style="padding: 8px 12px 8px 0; vertical-align: top; width: 180px; font-weight: 700; border-bottom: 1px solid #e5e7eb;">${escapeHtml(
                  label,
                )}</td>
                <td style="padding: 8px 0; vertical-align: top; border-bottom: 1px solid #e5e7eb;">${escapeHtml(
                  value,
                )}</td>
              </tr>
            `,
          )
          .join("")}
      </table>
      <div style="margin-top: 20px;">
        <div style="font-weight: 700; margin-bottom: 8px;">Message</div>
        <div style="white-space: pre-wrap; background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px;">${escapeHtml(
          form.message,
        )}</div>
      </div>
    </div>
  `;
}

function getMailerConfig() {
  const host = process.env.SMTP_HOST;
  const portValue = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromAddress = process.env.CONTACT_FROM_EMAIL || user;
  const recipient =
    process.env.CONTACT_RECIPIENT_EMAIL || "policedogcentreindia@gmail.com";
  const fromName = process.env.CONTACT_FROM_NAME || "Police Dog Centre India";

  if (!host || !portValue || !user || !pass || !fromAddress) {
    throw new Error(
      "Mail is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and CONTACT_RECIPIENT_EMAIL in .env.local.",
    );
  }

  const port = Number(portValue);

  if (Number.isNaN(port)) {
    throw new Error("SMTP_PORT must be a number.");
  }

  return {
    recipient,
    fromName,
    fromAddress,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    }),
  };
}

// Max lengths per field; anything longer is rejected rather than truncated.
const FIELD_LIMITS: Record<keyof ContactFormPayload, number> = {
  name: 100,
  email: 254,
  phone: 30,
  organization: 150,
  service: 200,
  preferredDate: 50,
  participants: 20,
  message: 5000,
};

const FIELD_LABELS: Record<keyof ContactFormPayload, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  organization: "Organization",
  service: "Service",
  preferredDate: "Preferred date",
  participants: "Participants",
  message: "Message",
};

// One plain address only — it becomes the email's Reply-To.
const EMAIL_PATTERN =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/** Returns a clean payload, or a user-facing error message. */
function validatePayload(payload: unknown): ContactFormPayload | string {
  if (!payload || typeof payload !== "object") {
    return "Please complete all required fields before sending.";
  }
  const source = payload as Record<string, unknown>;
  const clean: Partial<Record<keyof ContactFormPayload, string>> = {};

  for (const field of Object.keys(FIELD_LIMITS) as (keyof ContactFormPayload)[]) {
    const value = source[field];
    if (value !== undefined && value !== null && typeof value !== "string") {
      return `${FIELD_LABELS[field]} is invalid.`;
    }
    const trimmed = (value ?? "").trim();
    if (trimmed.length > FIELD_LIMITS[field]) {
      return `${FIELD_LABELS[field]} is too long (max ${FIELD_LIMITS[field]} characters).`;
    }
    clean[field] = trimmed;
  }

  const required = ["name", "email", "phone", "service", "message"] as const;
  if (required.some((field) => !clean[field])) {
    return "Please complete all required fields before sending.";
  }
  if (!EMAIL_PATTERN.test(clean.email!)) {
    return "Please enter a valid email address.";
  }

  return {
    name: clean.name!,
    email: clean.email!,
    phone: clean.phone!,
    organization: clean.organization ?? "",
    service: clean.service!,
    preferredDate: clean.preferredDate || undefined,
    participants: clean.participants || undefined,
    message: clean.message!,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    // Honeypot: the "website" field is hidden from people, so only bots fill
    // it. Pretend success so they don't learn to skip it.
    if (body && typeof body === "object" && (body as { website?: unknown }).website) {
      return NextResponse.json({ message: "Message sent successfully." });
    }

    const payload = validatePayload(body);

    if (typeof payload === "string") {
      return NextResponse.json({ message: payload }, { status: 400 });
    }

    const { transporter, recipient, fromAddress, fromName } = getMailerConfig();

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to: recipient,
      replyTo: payload.email,
      subject: `New contact form submission from ${payload.name}`,
      text: buildTextBody(payload),
      html: buildHtmlBody(payload),
    });

    return NextResponse.json({ message: "Message sent successfully." });
  } catch (error) {
    // Details stay in the server log; never echo internal errors (they can
    // name env vars, SMTP hosts, etc.) back to the visitor.
    console.error("Contact form email failed", error);

    return NextResponse.json(
      { message: "Unable to send message right now. Please try again later." },
      { status: 500 },
    );
  }
}
