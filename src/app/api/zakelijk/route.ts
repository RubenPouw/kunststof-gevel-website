import { NextResponse } from "next/server";

import { submitZakelijkAccountLead } from "@/lib/leads";
import { parseZakelijkAccountBody } from "@/lib/zakelijk-account";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const input = parseZakelijkAccountBody(body);
  if (!input) {
    return NextResponse.json({ ok: false, error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const result = await submitZakelijkAccountLead(input);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, reference: result.reference });
}
