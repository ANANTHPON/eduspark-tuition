import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { status: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const paidEnrollments = (db.enrollments || []).filter(
      (e) =>
        e.studentEmail.toLowerCase() === email &&
        (e.status === "Enrolled" || e.status === "Paid")
    );

    if (paidEnrollments.length === 0) {
      return NextResponse.json(
        {
          status: false,
          notPaid: true,
          contact: db.settings,
          message:
            "No active paid batch found for this email. Please contact Admin to complete payment and activate your login."
        },
        { status: 403 }
      );
    }

    const existing = (db.students || []).find((s) => s.email.toLowerCase() === email);
    if (!existing || existing.password !== password) {
      return NextResponse.json(
        { status: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { password: _pw, ...safeStudent } = existing;
    return NextResponse.json({ status: true, data: safeStudent });
  } catch {
    return NextResponse.json({ status: false, message: "Authentication error" }, { status: 500 });
  }
}
