import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import Razorpay from "razorpay";
import {
  parseCartItems,
  priceCart,
  PRODUCT_PRICING_COLUMNS,
  type ProductRow,
} from "@/lib/order";

// Service-role client — never exposed to the browser
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// ── Helpers ────────────────────────────────────────────────────────────────────

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Delivery form ──────────────────────────────────────────────────────────────

type DeliveryForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  address2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
};

const FORM_RULES: Record<
  keyof DeliveryForm,
  { required: boolean; max: number; pattern?: RegExp }
> = {
  name: { required: true, max: 100 },
  email: {
    required: true,
    max: 254,
    pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
  },
  phone: { required: true, max: 10, pattern: /^[6-9]\d{9}$/ },
  address: { required: true, max: 200 },
  address2: { required: false, max: 200 },
  landmark: { required: false, max: 200 },
  city: { required: true, max: 100 },
  state: { required: true, max: 100 },
  pincode: { required: true, max: 6, pattern: /^\d{6}$/ },
};

/** Returns a clean, trimmed form, or an error message. */
function parseDeliveryForm(raw: unknown): DeliveryForm | string {
  if (!raw || typeof raw !== "object") return "Missing delivery details";
  const source = raw as Record<string, unknown>;
  const out = {} as DeliveryForm;

  for (const [field, rule] of Object.entries(FORM_RULES) as [
    keyof DeliveryForm,
    (typeof FORM_RULES)[keyof DeliveryForm],
  ][]) {
    const value = source[field];
    if (value !== undefined && value !== null && typeof value !== "string") {
      return `Invalid delivery field: ${field}`;
    }
    const trimmed = (value ?? "").trim();
    if (rule.required && !trimmed) return `Missing delivery field: ${field}`;
    if (trimmed.length > rule.max) return `Delivery field too long: ${field}`;
    if (trimmed && rule.pattern && !rule.pattern.test(trimmed)) {
      return `Invalid delivery field: ${field}`;
    }
    out[field] = trimmed;
  }
  return out;
}

// ── Email ──────────────────────────────────────────────────────────────────────

type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
};

function createTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ── Store-owner notification ───────────────────────────────────────────────────

async function sendAdminOrderNotification({
  form,
  items,
  subtotal,
  shipping,
  total,
  address,
  paymentId,
  orderId,
  orderSaved,
}: {
  form: Record<string, unknown>;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  address: string;
  paymentId: string;
  orderId: string;
  orderSaved: boolean;
}) {
  const recipient =
    process.env.ORDER_NOTIFY_EMAIL ||
    process.env.CONTACT_RECIPIENT_EMAIL ||
    "policedogcentreindia@gmail.com";

  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  const placedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const totalQty = items.reduce((s, i) => s + Number(i.quantity || 0), 0);

  const itemRows = items
    .map((item) => {
      const variant =
        [item.color, item.size ? `Size ${item.size}` : null]
          .filter(Boolean)
          .map(escapeHtml)
          .join(" · ") || "—";
      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="font-size:12px;color:#6b7280;">ID: ${escapeHtml(item.id)}</span>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">${variant}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;font-weight:bold;">${Number(item.quantity)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${inr(item.price * item.quantity)}</td>
        </tr>`;
    })
    .join("");

  const row = (label: string, value: unknown) => `
    <tr>
      <td style="padding:6px 12px 6px 0;width:150px;color:#6b7280;vertical-align:top;">${label}</td>
      <td style="padding:6px 0;vertical-align:top;">${escapeHtml(value)}</td>
    </tr>`;

  const html = `
<div style="font-family:Arial,sans-serif;color:#1f2937;line-height:1.5;max-width:680px;">
  <div style="background:#0f1f33;color:#f8f2e7;padding:20px 24px;border-radius:12px 12px 0 0;">
    <p style="margin:0;font-size:11px;letter-spacing:2px;color:#c9a45a;text-transform:uppercase;">PDCI Store · New Order</p>
    <h2 style="margin:6px 0 0;font-weight:normal;">Order received — please prepare for dispatch</h2>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    ${
      orderSaved
        ? ""
        : `<p style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;margin:0 0 20px;">
            ⚠️ Payment was verified but this order <strong>could not be saved to the database</strong>. Please record it manually.
          </p>`
    }
    <p style="margin:0 0 20px;">
      A new paid order of <strong>${inr(total)}</strong> (${totalQty} item${totalQty === 1 ? "" : "s"}) was placed on ${escapeHtml(placedAt)} IST.
      Please pack the items below and arrange shipping to the customer.
    </p>

    <h3 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;color:#6b7280;">Items to pack</h3>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr style="background:#f9fafb;text-align:left;">
        <th style="padding:8px;">Product</th>
        <th style="padding:8px;">Variant</th>
        <th style="padding:8px;text-align:center;">Qty</th>
        <th style="padding:8px;text-align:right;">Amount</th>
      </tr>
      ${itemRows}
      <tr><td colspan="3" style="padding:8px;text-align:right;color:#6b7280;">Subtotal</td><td style="padding:8px;text-align:right;">${inr(subtotal)}</td></tr>
      <tr><td colspan="3" style="padding:8px;text-align:right;color:#6b7280;">Shipping</td><td style="padding:8px;text-align:right;">${shipping === 0 ? "Free" : inr(shipping)}</td></tr>
      <tr><td colspan="3" style="padding:8px;text-align:right;font-weight:bold;">Total paid</td><td style="padding:8px;text-align:right;font-weight:bold;color:#b8862f;">${inr(total)}</td></tr>
    </table>

    <h3 style="margin:24px 0 8px;font-size:14px;text-transform:uppercase;color:#6b7280;">Ship to</h3>
    <table cellpadding="0" cellspacing="0" style="font-size:14px;">
      ${row("Name", form.name)}
      ${row("Phone", form.phone)}
      ${row("Email", form.email)}
      ${row("Address", address)}
    </table>

    <h3 style="margin:24px 0 8px;font-size:14px;text-transform:uppercase;color:#6b7280;">Payment</h3>
    <table cellpadding="0" cellspacing="0" style="font-size:14px;">
      ${row("Status", "Paid (signature verified)")}
      ${row("Payment ID", paymentId)}
      ${row("Razorpay Order ID", orderId)}
    </table>
  </div>
</div>`;

  const text = [
    "NEW ORDER RECEIVED — please prepare for dispatch",
    orderSaved ? null : "WARNING: order could not be saved to the database — record it manually.",
    `Placed: ${placedAt} IST`,
    "",
    "Items:",
    ...items.map(
      (i) =>
        `- ${i.name}${i.color ? ` | ${i.color}` : ""}${i.size ? ` | Size ${i.size}` : ""} x${i.quantity} = ${inr(i.price * i.quantity)}`,
    ),
    "",
    `Subtotal: ${inr(subtotal)}`,
    `Shipping: ${shipping === 0 ? "Free" : inr(shipping)}`,
    `Total paid: ${inr(total)}`,
    "",
    `Ship to: ${form.name}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
    `Address: ${address}`,
    "",
    `Payment ID: ${paymentId}`,
    `Razorpay Order ID: ${orderId}`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  await createTransporter().sendMail({
    from: `"PDCI Store" <${process.env.SMTP_USER}>`,
    to: recipient,
    replyTo: String(form.email),
    subject: `🛒 New Order ${inr(total)} — ${String(form.name)} — Prepare for dispatch`,
    text,
    html,
  });
}

async function sendConfirmationEmail({
  name,
  email,
  phone,
  items,
  total,
  address,
  paymentId,
}: {
  name: string;
  email: string;
  phone: string;
  items: OrderItem[];
  total: number;
  address: string;
  paymentId: string;
}) {
  const transporter = createTransporter();

  const itemsHtml = items
    .map((item) => {
      const meta = [
        item.color ? escapeHtml(item.color) : null,
        item.size ? `Size: ${escapeHtml(item.size)}` : null,
      ]
        .filter(Boolean)
        .join(" · ");

      return `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #ece6d8;">
            <span style="font-size:14px;font-weight:bold;color:#1a2a3a;">${escapeHtml(item.name)}</span><br/>
            ${meta ? `<span style="font-size:12px;color:#888;">${meta}</span><br/>` : ""}
            <span style="font-size:12px;color:#888;">Qty: ${Number(item.quantity)}</span>
          </td>
          <td style="padding:14px 0;border-bottom:1px solid #ece6d8;text-align:right;vertical-align:top;">
            <span style="font-size:14px;font-weight:bold;color:#c9a45a;">
              ₹${(item.price * item.quantity).toLocaleString("en-IN")}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f2ede4;font-family:Georgia,'Times New Roman',serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f2ede4;padding:40px 16px;">
    <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0"
      style="max-width:600px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;
             box-shadow:0 8px 40px rgba(0,0,0,0.10);">

      <!-- Header -->
      <tr>
        <td style="background:#0f1f33;padding:44px 40px 36px;text-align:center;">
          <p style="margin:0 0 10px;font-size:11px;letter-spacing:3px;color:#c9a45a;text-transform:uppercase;">
            Police Dog Centre India
          </p>
          <h1 style="margin:0;font-size:28px;color:#f8f2e7;font-family:Georgia,serif;font-weight:normal;">
            Order Confirmed
          </h1>
          <div style="width:48px;height:2px;background:#c9a45a;margin:16px auto 0;"></div>
        </td>
      </tr>

      <!-- Greeting -->
      <tr>
        <td style="padding:36px 40px 0;">
          <p style="margin:0 0 8px;font-size:20px;color:#1a2a3a;">
            Thank you, <strong>${escapeHtml(name)}</strong>!
          </p>
          <p style="margin:0;font-size:14px;color:#666;line-height:1.7;font-family:Arial,sans-serif;">
            Your order has been received and confirmed. We'll get it ready for dispatch shortly.
            Keep this email as your order receipt.
          </p>
        </td>
      </tr>

      <!-- Order meta -->
      <tr>
        <td style="padding:24px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0"
            style="background:#f9f5ee;border-radius:12px;border:1px solid #ece6d8;">
            <tr>
              <td style="padding:16px 20px;">
                <p style="margin:0 0 4px;font-size:11px;color:#999;text-transform:uppercase;
                           letter-spacing:1px;font-family:Arial,sans-serif;">Payment ID</p>
                <p style="margin:0;font-size:13px;color:#1a2a3a;font-family:'Courier New',monospace;">
                  ${escapeHtml(paymentId)}
                </p>
              </td>
              <td style="padding:16px 20px;border-left:1px solid #ece6d8;">
                <p style="margin:0 0 4px;font-size:11px;color:#999;text-transform:uppercase;
                           letter-spacing:1px;font-family:Arial,sans-serif;">Mobile</p>
                <p style="margin:0;font-size:13px;color:#1a2a3a;font-family:Arial,sans-serif;">
                  ${escapeHtml(phone)}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Items -->
      <tr>
        <td style="padding:32px 40px 0;">
          <p style="margin:0 0 4px;font-size:11px;color:#999;text-transform:uppercase;
                     letter-spacing:1px;font-family:Arial,sans-serif;">Items Ordered</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${itemsHtml}
            <tr>
              <td style="padding:18px 0 0;font-family:Arial,sans-serif;">
                <span style="font-size:14px;font-weight:bold;color:#1a2a3a;">Total Paid</span>
              </td>
              <td style="padding:18px 0 0;text-align:right;">
                <span style="font-size:20px;font-weight:bold;color:#c9a45a;">
                  ₹${total.toLocaleString("en-IN")}
                </span>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Divider -->
      <tr>
        <td style="padding:28px 40px;">
          <div style="height:1px;background:#ece6d8;"></div>
        </td>
      </tr>

      <!-- Delivery address -->
      <tr>
        <td style="padding:0 40px 36px;">
          <p style="margin:0 0 8px;font-size:11px;color:#999;text-transform:uppercase;
                     letter-spacing:1px;font-family:Arial,sans-serif;">Delivery Address</p>
          <p style="margin:0;font-size:14px;color:#444;line-height:1.8;font-family:Arial,sans-serif;">
            ${escapeHtml(address)}
          </p>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#0f1f33;padding:28px 40px;text-align:center;">
          <p style="margin:0 0 8px;font-size:12px;color:#d0d8e3;font-family:Arial,sans-serif;">
            Questions? Reach us at
            <a href="mailto:policedogcentreindia@gmail.com"
               style="color:#c9a45a;text-decoration:none;">
              policedogcentreindia@gmail.com
            </a>
          </p>
          <p style="margin:0;font-size:11px;color:#4a5f78;font-family:Arial,sans-serif;">
            © 2025 Police Dog Centre India · All rights reserved
          </p>
        </td>
      </tr>

    </table>
    </td></tr>
  </table>

</body>
</html>
  `;

  await transporter.sendMail({
    from: `"Police Dog Centre India" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Order Confirmed – ₹${total.toLocaleString("en-IN")} | PDCI Store`,
    html,
  });
}

// ── POST /api/verify-payment ───────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) ?? {};
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      form: rawForm,
    } = body;

    // ── 1. Validate presence of required fields ──────────────────────────────
    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^order_[A-Za-z0-9]{1,40}$/.test(razorpay_order_id) ||
      !/^pay_[A-Za-z0-9]{1,40}$/.test(razorpay_payment_id)
    ) {
      return NextResponse.json(
        { error: "Missing or invalid required fields" },
        { status: 400 },
      );
    }

    // Delivery form: mirror the checkout form's rules server-side. The email
    // must be exactly one plain address — it's used as a mail recipient, and
    // nodemailer would treat "a@x.com, b@y.com" as several recipients.
    const form = parseDeliveryForm(rawForm);
    if (typeof form === "string") {
      return NextResponse.json({ error: form }, { status: 400 });
    }

    // ── 2. Verify Razorpay HMAC signature ────────────────────────────────────
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error("RAZORPAY_KEY_SECRET not set");
      return NextResponse.json(
        { error: "Payment configuration error" },
        { status: 500 },
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // Timing-safe comparison prevents timing attacks
    const sigBuffer = Buffer.from(razorpay_signature, "hex");
    const expectedBuffer = Buffer.from(expectedSig, "hex");

    const signaturesMatch =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!signaturesMatch) {
      console.error("Razorpay signature mismatch — possible tampered response");
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 },
      );
    }

    // ── 3. Replay protection: each Razorpay order/payment is processed once ──
    // A signature stays valid forever, so without this the same payment could
    // be resubmitted to create many "paid" orders. A repeat returns success
    // (so a genuine client retry is harmless) but performs no side effects.
    const { data: existing, error: existingError } = await supabase
      .from("orders")
      .select("id")
      .or(
        `razorpay_order_id.eq.${razorpay_order_id},razorpay_payment_id.eq.${razorpay_payment_id}`,
      )
      .limit(1);

    if (existingError) {
      console.error("Duplicate-order lookup failed:", existingError);
      return NextResponse.json(
        { error: "Could not verify order" },
        { status: 500 },
      );
    }
    if (existing && existing.length > 0) {
      return NextResponse.json({ success: true, alreadyProcessed: true });
    }

    // ── 4. Re-price the cart server-side (never trust client amounts) ───────
    const parsed = parseCartItems(items);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const ids = [...new Set(parsed.value.map((l) => l.id))];
    const { data: products, error: priceError } = await supabase
      .from("products")
      .select(PRODUCT_PRICING_COLUMNS)
      .in("id", ids);

    if (priceError || !products) {
      return NextResponse.json(
        { error: "Could not verify prices" },
        { status: 500 },
      );
    }

    const priced = priceCart(parsed.value, products as ProductRow[]);
    if (!priced.ok) {
      return NextResponse.json({ error: priced.error }, { status: 400 });
    }
    const { lines: pricedItems, subtotal, shipping, total } = priced.value;

    // ── 5. Bind the payment to this cart ──────────────────────────────────────
    // The signature only proves *some* order was paid. Confirm the amount that
    // order was created for is exactly what this cart costs, so a cheap payment
    // can't be reused to confirm an expensive cart.
    let rzpOrder;
    try {
      rzpOrder = await razorpay.orders.fetch(razorpay_order_id);
    } catch (fetchErr) {
      console.error("Razorpay order fetch failed:", fetchErr);
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 },
      );
    }

    if (
      Number(rzpOrder.amount) !== Math.round(total * 100) ||
      rzpOrder.currency !== "INR"
    ) {
      console.error(
        `Cart/payment mismatch for ${razorpay_order_id}: paid ${rzpOrder.amount} paise, cart is ${Math.round(total * 100)} paise`,
      );
      return NextResponse.json(
        { error: "Payment does not match cart" },
        { status: 400 },
      );
    }

    // ── 6. Build address string ───────────────────────────────────────────────
    const address = [
      form.address,
      form.address2,
      form.city,
      `${form.state} - ${form.pincode}`,
      form.landmark ? `Near: ${form.landmark}` : null,
    ]
      .filter(Boolean)
      .join(", ");

    // ── 7. Insert order (server-side with service role) ───────────────────────
    const { error: orderError } = await supabase.from("orders").insert({
      customer_name: form.name,
      customer_email: form.email,
      customer_phone: form.phone,
      items: pricedItems,
      total,
      razorpay_order_id,
      razorpay_payment_id,
      status: "paid",
      address,
    });

    if (orderError) {
      if (orderError.code === "23505") {
        // Unique-constraint hit: a concurrent request already recorded this
        // payment. Stop here so stock and emails aren't processed twice.
        return NextResponse.json({ success: true, alreadyProcessed: true });
      }
      // Payment is verified — log but don't block the response
      console.error("Order insert error:", orderError);
    }

    // ── 8. Deduct stock ───────────────────────────────────────────────────────
    for (const item of pricedItems) {
      if (!item.color && !item.size) continue;
      const variantKey = [item.color, item.size].filter(Boolean).join("-");
      const { error: stockError } = await supabase.rpc("deduct_variant_stock", {
        p_product_id: item.id,
        p_variant_key: variantKey,
        p_qty: item.quantity,
      });
      if (stockError) {
        console.error(
          `Stock deduction failed for product ${item.id}:`,
          stockError,
        );
      }
    }

    // ── 9. Send customer confirmation + store-owner notification ──────────────
    // Sent in parallel; an email failure must not fail the payment response.
    const [customerMail, adminMail] = await Promise.allSettled([
      sendConfirmationEmail({
        name: String(form.name),
        email: String(form.email),
        phone: String(form.phone),
        items: pricedItems,
        total,
        address,
        paymentId: razorpay_payment_id,
      }),
      sendAdminOrderNotification({
        form,
        items: pricedItems,
        subtotal,
        shipping,
        total,
        address,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        orderSaved: !orderError,
      }),
    ]);
    if (customerMail.status === "rejected") {
      console.error("Confirmation email failed:", customerMail.reason);
    }
    if (adminMail.status === "rejected") {
      console.error("Admin order notification failed:", adminMail.reason);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("verify-payment error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
