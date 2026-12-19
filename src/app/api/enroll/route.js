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
    const enrolledCourseIds = new Set(list.map((e) => e.courseId));
    const myCourses = db.courses
      .filter((c) => enrolledCourseIds.has(c.id))
      .map((c) => {
        const isUnlocked = list.some(
          (e) => e.courseId === c.id && (e.status === "Enrolled" || e.status === "Paid")
        );
        return isUnlocked ? c : { ...c, meetLink: null };
      });
    return NextResponse.json({ status: true, data: list, courses: myCourses });
  }

  return NextResponse.json({
    status: true,
    data: { enrollments: db.enrollments, demos: db.demos }
  });
}

export async function POST(req) {
  const body = await req.json();
  const type = body.type || "inquiry"; // "inquiry" | "demo"
  const db = await readDb();
  if (!db.notifications) db.notifications = [];

  if (type === "demo") {
    const demo = {
      id: `demo-${Date.now()}`,
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      interest: String(body.interest || "Online Tuition").trim(),
      message: String(body.message || "").trim(),
      createdAt: new Date().toISOString()
    };
    db.demos.unshift(demo);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: "inquiry",
      title: "New Query / Demo Request!",
      message: `${demo.name} (${demo.phone}) asked about ${demo.interest}${
        demo.message ? `: "${demo.message}"` : ""
      }`,
      read: false,
      createdAt: new Date().toISOString()
    });
    await writeDb(db);
    return NextResponse.json({ status: true, data: demo }, { status: 201 });
  }

  const course = db.courses.find((c) => c.id === body.courseId);
  if (!course) {
    return NextResponse.json({ status: false, message: "Course not found" }, { status: 404 });
  }

  const inquiry = {
    id: `enr-${Date.now()}`,
    enrollCode: `INQ-${Math.floor(100000 + Math.random() * 900000)}`,
    courseId: course.id,
    courseTitle: course.title,
    studentName: String(body.studentName || "").trim(),
    studentEmail: String(body.studentEmail || "").trim(),
    studentPhone: String(body.studentPhone || "").trim(),
    message: String(body.message || "").trim(),
    amount: course.price,
    status: "New Inquiry",
    createdAt: new Date().toISOString()
  };

  db.enrollments.unshift(inquiry);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    type: "inquiry",
    title: `New Batch Inquiry: ${course.title}`,
    message: `${inquiry.studentName} (${inquiry.studentPhone || inquiry.studentEmail}) raised a query for ${course.title}`,
    read: false,
    createdAt: new Date().toISOString()
  });

  await writeDb(db);
  return NextResponse.json({ status: true, data: inquiry }, { status: 201 });
}

export async function PATCH(req) {
  const body = await req.json();
  const id = String(body.id || "");
  const status = String(body.status || "");
  if (!id || !["New Inquiry", "Contacted", "Enrolled"].includes(status)) {
    return NextResponse.json({ status: false, message: "Invalid status" }, { status: 400 });
  }

  const db = await readDb();
  const idx = db.enrollments.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ status: false, message: "Inquiry not found" }, { status: 404 });
  }

  db.enrollments[idx].status = status;

  // Auto-create student login credentials when Mentor marks student as Enrolled
  if (status === "Enrolled") {
    const enr = db.enrollments[idx];
    const email = enr.studentEmail.toLowerCase();
    if (!db.students) db.students = [];
    let stu = db.students.find((s) => s.email.toLowerCase() === email);
    if (!stu) {
      const generatedPass = `Edu@${Math.floor(1000 + Math.random() * 9000)}`;
      stu = {
        id: `stu-${Date.now()}`,
        name: enr.studentName,
        email,
        phone: enr.studentPhone,
        password: generatedPass,
        createdAt: new Date().toISOString()
      };
      db.students.push(stu);
    }
    db.enrollments[idx].loginPassword = stu.password;
  }

  await writeDb(db);
  return NextResponse.json({ status: true, data: db.enrollments[idx] });
}
