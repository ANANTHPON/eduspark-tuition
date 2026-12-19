import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ status: true, data: db.courses });
}

export async function POST(req) {
  const body = await req.json();
  const title = String(body.title || "").trim();
  const category = String(body.category || "School Tuition").trim();
  const schedule = String(body.schedule || "Mon–Fri • 7:00 PM IST").trim();
  const duration = String(body.duration || "4 Weeks Live").trim();
  const price = Number(body.price);
  const meetLink = String(body.meetLink || "https://meet.google.com/new").trim();
  const description = String(body.description || "").trim();

  if (!title || !Number.isFinite(price) || price <= 0) {
    return NextResponse.json({ status: false, message: "Title and valid fee required" }, { status: 400 });
  }

  const db = await readDb();
  const course = {
    id: `c-${Date.now()}`,
    title,
    category,
    instructor: "Ananth P",
    schedule,
    duration,
    price: Math.round(price),
    meetLink,
    description: description || "Live interactive batch with recordings and Q&A."
  };

  db.courses.unshift(course);
  await writeDb(db);
  return NextResponse.json({ status: true, data: course }, { status: 201 });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = await readDb();
  db.courses = db.courses.filter((c) => c.id !== id);
  await writeDb(db);
  return NextResponse.json({ status: true });
}
