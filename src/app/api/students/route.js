import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const action = body.action || "login"; // "signup" | "login"
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!email || !password) {
      return NextResponse.json(
        { status: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (!db.students) db.students = [];

    if (action === "signup") {
      if (!name) {
        return NextResponse.json(
          { status: false, message: "Full name is required for signup." },
          { status: 400 }
        );
      }
      if (db.students.some((s) => s.email.toLowerCase() === email)) {
        return NextResponse.json(
          { status: false, message: "Email already registered. Please Sign In." },
          { status: 409 }
        );
      }

      const student = {
        id: `stu-${Date.now()}`,
        name,
        email,
        phone,
        password,
        createdAt: new Date().toISOString()
      };
      db.students.push(student);
      await writeDb(db);

      const { password: _pw, ...safeStudent } = student;
      return NextResponse.json({ status: true, data: safeStudent }, { status: 201 });
    }

    // Login
    const existing = db.students.find((s) => s.email.toLowerCase() === email);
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
