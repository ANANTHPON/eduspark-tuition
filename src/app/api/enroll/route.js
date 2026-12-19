import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const db = await readDb();

  if (email) {
    const list = db.enrollments.filter(
      (e) => e.studentEmail.toLowerCase() === email.trim().toLowerCase()
    );
    return NextResponse.json({ status: true, data: list, courses: db.courses });
  }

  return NextResponse.json({
    status: true,
    data: { enrollments: db.enrollments, demos: db.demos }
  });
}

export async function POST(req) {
  const body = await req.json();
  const type = body.type || "enroll"; // "enroll" | "demo"
  const db = await readDb();

  if (type === "demo") {
    const demo = {
      id: `demo-${Date.now()}`,
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      interest: String(body.interest || "Online Tuition").trim(),
      createdAt: new Date().toISOString()
    };
    db.demos.unshift(demo);
    await writeDb(db);
    return NextResponse.json({ status: true, data: demo }, { status: 201 });
  }

  const course = db.courses.find((c) => c.id === body.courseId);
  if (!course) {
    return NextResponse.json({ status: false, message: "Course not found" }, { status: 404 });
  }

  const enrollment = {
    id: `enr-${Date.now()}`,
    enrollCode: `EDU-${Math.floor(100000 + Math.random() * 900000)}`,
    courseId: course.id,
    courseTitle: course.title,
    studentName: String(body.studentName || "").trim(),
    studentEmail: String(body.studentEmail || "").trim(),
    studentPhone: String(body.studentPhone || "").trim(),
    amount: course.price,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  db.enrollments.unshift(enrollment);
  await writeDb(db);
  return NextResponse.json({ status: true, data: enrollment }, { status: 201 });
}
