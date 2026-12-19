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

export async function PUT(req) {
  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ status: false, message: "Course ID required" }, { status: 400 });
  }

  const db = await readDb();
  const idx = db.courses.findIndex((c) => c.id === id);
  if (idx === -1) {
    return NextResponse.json({ status: false, message: "Course not found" }, { status: 404 });
  }

  const current = db.courses[idx];
  db.courses[idx] = {
    ...current,
    title: body.title !== undefined ? String(body.title).trim() : current.title,
    category: body.category !== undefined ? String(body.category).trim() : current.category,
    schedule: body.schedule !== undefined ? String(body.schedule).trim() : current.schedule,
    duration: body.duration !== undefined ? String(body.duration).trim() : current.duration,
    price: body.price !== undefined ? Math.round(Number(body.price)) : current.price,
    meetLink: body.meetLink !== undefined ? String(body.meetLink).trim() : current.meetLink,
    description:
      body.description !== undefined ? String(body.description).trim() : current.description
  };

  await writeDb(db);
  return NextResponse.json({ status: true, data: db.courses[idx] });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = await readDb();
  db.courses = db.courses.filter((c) => c.id !== id);
  await writeDb(db);
  return NextResponse.json({ status: true });
}
