import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ status: true, data: db.settings });
}

export async function PUT(req) {
  const body = await req.json();
  const db = await readDb();
  db.settings = {
    phone: String(body.phone || db.settings.phone).trim(),
    whatsapp: String(body.whatsapp || db.settings.whatsapp).replace(/\D/g, ""),
    email: String(body.email || db.settings.email).trim(),
    location: String(body.location || db.settings.location).trim()
  };
  await writeDb(db);
  return NextResponse.json({ status: true, data: db.settings });
}
