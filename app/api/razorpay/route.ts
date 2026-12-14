import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@supabase/supabase-js";
import {
  parseCartItems,
  priceCart,
  PRODUCT_PRICING_COLUMNS,
  type ProductRow,
} from "@/lib/order";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);

    const parsed = parseCartItems(body?.items);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    // Fetch real prices from the database
    const ids = [...new Set(parsed.value.map((l) => l.id))];
    const { data: products, error } = await supabase
      .from("products")
      .select(PRODUCT_PRICING_COLUMNS)
      .in("id", ids);

    if (error || !products) {
      return NextResponse.json(
        { error: "Could not verify prices" },
        { status: 500 },
      );
    }

    // Calculate total server-side
    const priced = priceCart(parsed.value, products as ProductRow[]);
    if (!priced.ok) {
      return NextResponse.json({ error: priced.error }, { status: 400 });
    }
    const { total } = priced.value;

    const order = await razorpay.orders.create({
      amount: Math.round(total * 100), // paise
      currency: "INR",
      receipt: `pdci_${Date.now()}`,
    });

    return NextResponse.json({ orderId: order.id, amount: total });
  } catch (err) {
    console.error("Razorpay error:", err);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
