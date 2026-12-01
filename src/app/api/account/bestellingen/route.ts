import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { listProducts } from "@/lib/catalog";
import {
  createCustomerAccessToken,
  fetchCustomerOrders,
  withCartLines,
} from "@/lib/shopify/customer";

export const dynamic = "force-dynamic";

const COOKIE = "kg_shopify_customer";

function cookieOptions(expiresAt: string) {
  const expires = new Date(expiresAt);
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(Number.isNaN(expires.getTime()) ? {} : { expires }),
  };
}

export async function GET() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return NextResponse.json({ ok: true, signedIn: false, orders: [] });
  const fetched = await fetchCustomerOrders(token);
  if (!fetched.ok) {
    jar.delete(COOKIE);
    return NextResponse.json({ ok: false, signedIn: false, error: fetched.error, orders: [] }, { status: 401 });
  }
  const products = await listProducts();
  return NextResponse.json({ ok: true, signedIn: true, orders: withCartLines(fetched.orders, products) });
}

export async function POST(request: Request) {
  let email = "";
  let password = "";
  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    email = String(body.email ?? "");
    password = String(body.password ?? "");
  } catch {
    return NextResponse.json({ ok: false, error: "De aanvraag is onleesbaar." }, { status: 400 });
  }
  const session = await createCustomerAccessToken(email, password);
  if (!session.ok) {
    return NextResponse.json({ ok: false, signedIn: false, error: session.error, orders: [] }, { status: 401 });
  }
  const jar = await cookies();
  jar.set(COOKIE, session.accessToken, cookieOptions(session.expiresAt));
  const fetched = await fetchCustomerOrders(session.accessToken);
  if (!fetched.ok) {
    return NextResponse.json({ ok: false, signedIn: true, error: fetched.error, orders: [] }, { status: 502 });
  }
  const products = await listProducts();
  return NextResponse.json({ ok: true, signedIn: true, orders: withCartLines(fetched.orders, products) });
}
