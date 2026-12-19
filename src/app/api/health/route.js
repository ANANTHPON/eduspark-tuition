import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({
      status: true,
      service: "eduspark-tuition",
      courses: db.courses.length,
      inquiries: db.enrollments.length
    });
  } catch {
    return NextResponse.json({ status: false }, { status: 500 });
  }
}
